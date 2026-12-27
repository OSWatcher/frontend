import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Component } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { answers, resetApi } from '@/tests/toyApi'
import MatrixView from '../MatrixView.vue'
import ProvenanceView from '../ProvenanceView.vue'
import TimelineView from '../TimelineView.vue'

vi.mock('@/graphql-client', async () => ({
  default: { query: (await import('@/tests/toyApi')).query }
}))
vi.mock('@/renderers/struct/StructRenderer.vue', () => ({ default: { template: '<i />' } }))

const commits = ['c1', 'c2', 'c3'].map((hash, i) => ({
  hash,
  name: `v${i + 1}`,
  date: `202${i}-01-01T00:00:00Z`
}))
const found = (hash: string, unit_price: number) => ({
  state: 'FOUND',
  kind: 'Toy',
  hash,
  props: { unit_price }
})
const car = {
  name: 'car',
  selector: '/box::BOXES/top/car',
  distinctHashes: 2,
  presentIn: 2,
  cells: [{ state: 'ABSENT' }, found('a', 16), found('b', 32)]
}
const matrix = {
  matrix: {
    commits,
    containerIn: 3,
    rowCount: 7,
    stableCount: 1,
    commonCount: 2,
    uniqueCount: 4,
    next: null,
    rows: [car]
  }
}

beforeEach(() => {
  setActivePinia(createPinia())
  resetApi({
    Matrix: () => matrix,
    FetchBranches: () => ({ branches: [{ name: 'main', tracks: { hash: 'c3' } }] })
  })
})

async function open(component: Component, path: string) {
  const routes = [
    '/',
    '/heatmap',
    '/compare',
    '/timeline',
    '/provenance',
    '/inspect/:pathMatch(.*)*'
  ]
  const router = createRouter({
    history: createMemoryHistory(),
    routes: routes.map((path) => ({ path, component: { template: '<i />' } }))
  })
  await router.push(path)
  const wrapper = mount(component, { global: { plugins: [router] } })
  await flushPromises()
  const links = () =>
    wrapper.findAll('a').map((link) => decodeURIComponent(link.attributes('href') ?? ''))
  return { router, wrapper, links }
}

describe('the matrix', () => {
  it('asks for the branch, and draws the versions of each row', async () => {
    answers.Matrix = vi.fn(() => matrix)
    const { wrapper, links } = await open(MatrixView, '/heatmap?branch=main&at=/box::BOXES/top')
    expect(answers.Matrix).toHaveBeenCalledWith(
      expect.objectContaining({
        childrenOf: '/box::BOXES/top',
        range: { startRef: 'main', direction: 'BACKWARD' },
        withProps: true
      })
    )
    expect(wrapper.findAll('.bar').map((bar) => bar.attributes('aria-label'))).toEqual([
      'v2: 0x10',
      'v3: 0x20'
    ])
    expect(wrapper.text()).toContain('Unique (4)')
    expect(links()).toContain('/timeline?branch=main&at=/box::BOXES/top/car')
  })

  it('compares the given commits, and forgets one', async () => {
    answers.Matrix = vi.fn(() => matrix)
    const { router, wrapper } = await open(MatrixView, '/compare?commit=c1&commit=c2&commit=c3')
    expect(answers.Matrix).toHaveBeenCalledWith(
      expect.objectContaining({ commits: ['c1', 'c2', 'c3'], childrenOf: '/' })
    )
    await wrapper.find('.n-tag__close').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.query.commit).toEqual(['c2', 'c3'])
  })

  it('explains an empty container', async () => {
    answers.Matrix = () => ({ matrix: { ...matrix.matrix, containerIn: 0, rows: [] } })
    const { wrapper } = await open(MatrixView, '/heatmap?branch=main&at=/nope')
    expect(wrapper.text()).toContain('/nope is in none of these commits')
  })
})

it('the timeline lists every commit, and links a change to its diff', async () => {
  const { wrapper, links } = await open(
    TimelineView,
    '/timeline?branch=main&at=/box::BOXES/top/car&kind=Toy'
  )
  expect(wrapper.findAll('tbody tr').map((row) => row.find('.state').text())).toEqual([
    'Modified',
    'Added',
    'Not there'
  ])
  expect(wrapper.text()).toContain('Unit price: 0x10 → 0x20')
  expect(links()).toContain('/inspect/c2/vs/c3?branch=main&at=/box::BOXES/top&select=car&kind=Toy')
})

it('the provenance groups the places by branch', async () => {
  answers.CommitGraph = () => ({
    branches: [{ name: 'main', tracks: { hash: 'c2' } }],
    commits: [
      { hash: 'c2', previous: { hash: 'c1' } },
      { hash: 'c1', previous: null }
    ]
  })
  answers.Provenance = ({ after }) => ({
    provenance: {
      next: after ? null : '2',
      items: [{ commit: commits[after ? 1 : 0], selector: '/a' }]
    }
  })
  const { wrapper } = await open(ProvenanceView, '/provenance?kind=File&hash=h')
  expect(wrapper.findAll('section h3').map((title) => title.text())).toEqual(['main 2 places'])
  expect(wrapper.findAll('.commit').map((link) => link.text())).toEqual(['v1', 'v2'])
  expect(wrapper.text()).toContain('All 2 places')
})

it('the matrix is operated with the keyboard', async () => {
  const { router, wrapper } = await open(MatrixView, '/heatmap?branch=main&at=/box::BOXES/top')
  const grid = wrapper.find('[role=grid]')
  const announced = () => {
    const id = grid.attributes('aria-activedescendant')
    return wrapper.find(`[id="${id}"]`).attributes('aria-label')
  }
  await grid.trigger('focus')
  await flushPromises()
  expect(announced()).toBe('car, v2, 2021-01-01, Unit price: 0x10, Toy a, Version 1 of 2')

  await grid.trigger('keydown', { key: 'ArrowRight' })
  expect(announced()).toContain('v3, 2022-01-01, Unit price: 0x20')
  await grid.trigger('keydown', { key: 'Home' })
  expect(announced()).toBe('car, v1, 2020-01-01, Not there')

  const push = vi.spyOn(router, 'push')
  await grid.trigger('keydown', { key: 'Enter' })
  expect(push).not.toHaveBeenCalled()
  await grid.trigger('keydown', { key: 'End' })
  await grid.trigger('keydown', { key: 'Enter' })
  await flushPromises()
  expect(decodeURIComponent(router.currentRoute.value.fullPath)).toBe(
    '/inspect/c3?branch=main&at=/box::BOXES/top&select=car'
  )
})
