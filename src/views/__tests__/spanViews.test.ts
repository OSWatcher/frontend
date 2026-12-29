import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Component } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { answers, recall, resetApi } from '@/tests/toyApi'
import CensusView from '../CensusView.vue'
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
    FetchBranches: () => ({ branches: [{ name: 'main', tracks: { hash: 'c3' } }] }),
    CommitGraph: () => ({
      branches: [
        { name: 'main', tracks: { hash: 'c2' } },
        { name: 'other', tracks: { hash: 'c3' } }
      ],
      commits: [
        { hash: 'c1', previous: null },
        { hash: 'c2', previous: { hash: 'c1' } },
        { hash: 'c3', previous: null }
      ]
    })
  })
})

async function open(component: Component, path: string) {
  const routes = [
    '/',
    '/heatmap',
    '/compare',
    '/timeline',
    '/census',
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

it('the timeline follows an item whose file has another name in each commit', async () => {
  const toy = (hash: string, unit_price: number, more: object) => ({
    ...found(hash, unit_price),
    selector: null,
    others: [],
    ...more
  })
  const old = '/box-1::BOXES/top/car'
  const cells = [
    toy('a', 16, { selector: old }),
    toy('b', 32, { others: [{ kind: 'Toy', hash: 'a', props: { unit_price: 16 } }] }),
    toy('b', 32, {})
  ]
  answers.Matrix = () => ({ matrix: { ...matrix.matrix, rows: [{ ...car, cells }] } })
  const { wrapper, links } = await open(
    TimelineView,
    '/timeline?branch=main&at=/box::BOXES/top/car'
  )
  const rows = wrapper.findAll('tbody tr')
  expect(rows.map((row) => row.find('.state').text())).toEqual(['Modified', 'Modified', 'Added'])
  expect(rows[1].text()).toContain('Unit price: 0x10 → 0x20')
  expect(rows[1].text()).toContain('also there: Unit price: 0x10')
  // The older one is gone
  expect(rows[0].find('.values').text()).toBe('')
  expect(links()).toEqual(
    expect.arrayContaining([
      '/inspect/c1?branch=main&at=/box-1::BOXES/top&select=car',
      '/inspect/c1/vs/c2?branch=main&at=/box::BOXES/top&select=car&old=/box-1',
      '/inspect/c2/vs/c3?branch=main&at=/box::BOXES/top&select=car'
    ])
  )
})

it('the timeline tells since when something refers to each version', async () => {
  const plate = (hash: string, number: string, references: unknown[]) => ({
    state: 'FOUND',
    kind: 'Plate',
    hash,
    props: { number },
    references
  })
  const cells = [plate('a', 'X-1', [recall([], true)]), plate('a', 'X-1', []), plate('b', 'Y', [])]
  answers.Matrix = vi.fn(({ withReferences }) => {
    expect(withReferences).toBe(true)
    return { matrix: { ...matrix.matrix, rows: [{ ...car, cells }] } }
  })
  const { wrapper } = await open(TimelineView, '/timeline?branch=main&at=/car::PLATES/plate')
  const rows = wrapper.findAll('tbody tr').map((row) => row.text())
  expect(rows[2]).toContain('Recalled since 2021-03-04')
  // Said once, not in the commits where nothing changed
  expect(rows[1]).not.toContain('Recalled')
  expect(rows[0]).not.toContain('Recalled')
})

describe('every node of a kind', () => {
  const life = (hash: string, branch: string, references: unknown[]) => ({
    node: { kind: 'Plate', hash, props: { number: `N-${hash}` } },
    branch,
    selectors: ['/car::PLATES/plate', '/van::PLATES/plate'],
    first: commits[0],
    last: commits[1],
    commitCount: 2,
    partialCount: branch === 'old' ? 5 : 0,
    references
  })
  beforeEach(() => {
    answers.Lifespans = ({ kind }) => ({
      lifespans: {
        isComplete: true,
        next: null,
        items:
          kind === 'Plate'
            ? [life('a', 'main', [recall(['x'], true), recall(['y'], true)]), life('b', 'old', [])]
            : []
      }
    })
  })

  it('has its life in each branch, and the first thing that refers to it', async () => {
    const { wrapper, links } = await open(ProvenanceView, '/provenance?kind=Plate')
    expect(wrapper.find('h2').text()).toBe('Every Plate')
    expect(wrapper.text()).toContain('2 of 2, one row per branch')
    expect(wrapper.findAll('td')[0].text()).toBe('main')
    expect(wrapper.text()).toContain('Number: N-a')
    expect(wrapper.findAll('td').map((cell) => cell.text())).toEqual(
      expect.arrayContaining(['2', '2 (5 partly analyzed)'])
    )
    expect(wrapper.text()).toMatch(/2020-01-01\s*v1/)
    expect(wrapper.text()).toMatch(/2021-01-01\s*v2/)
    expect(wrapper.text()).toMatch(/x:\s*Recalled since 2021-03-04/)
    expect(wrapper.text()).not.toContain('y:')
    expect(links()).toContain('/provenance?branch=main&at=/car::PLATES/plate&kind=Plate&hash=a')
  })

  it('is filtered by the URL', async () => {
    const some = await open(ProvenanceView, '/provenance?kind=Plate&filter=n-b v2')
    expect(some.wrapper.text()).toContain('1 of 2')
    const referred = await open(ProvenanceView, '/provenance?kind=Plate&referred=1')
    expect(referred.wrapper.text()).toContain('1 of 2')
    expect(referred.wrapper.text()).toContain('Number: N-a')
  })
})

it('asks for words when a kind has too many nodes, and lets the API look for them', async () => {
  answers.Lifespans = vi.fn(({ words }) => ({
    lifespans: { isComplete: words.length > 0, next: null, items: [] }
  }))
  const { router, wrapper } = await open(ProvenanceView, '/provenance?kind=Plate')
  expect(wrapper.text()).toContain('There are too many to list them all')
  await router.push('/provenance?kind=Plate&filter=/a/B  c')
  await flushPromises()
  expect(answers.Lifespans).toHaveBeenLastCalledWith(
    expect.objectContaining({ kind: 'Plate', words: ['/a/b', 'c'] })
  )
  expect(wrapper.text()).not.toContain('There are too many')
  expect(wrapper.text()).toContain('0 of 0')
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

describe('the census', () => {
  const census = [
    {
      commit: commits[1],
      analyzed: true,
      total: 4,
      without: 1,
      values: [{ value: '32', count: 3 }]
    },
    {
      commit: commits[0],
      analyzed: true,
      total: 4,
      without: 0,
      values: [
        { value: '16', count: 3 },
        { value: '32', count: 1 }
      ]
    }
  ]
  const path = '/census?branch=main&at=/usr::BOXES&below=top/car&prop=unit_price'
  const rows = (wrapper: Awaited<ReturnType<typeof open>>['wrapper']) =>
    wrapper.findAll('tbody tr').map((row) => row.findAll('th, td').map((cell) => cell.text()))

  beforeEach(() => {
    answers.Census = vi.fn(() => ({ census }))
  })

  it('counts by commit, or shares, of all or of those with a value', async () => {
    const { router, wrapper } = await open(CensusView, path)
    expect(answers.Census).toHaveBeenCalledWith({
      of: {
        items: '/usr::BOXES',
        also: [],
        direct: false,
        where: [],
        path: ['top', 'car'],
        prop: 'unit_price',
        ignoreCase: false
      },
      range: { startRef: 'main', direction: 'BACKWARD' }
    })
    expect(wrapper.findAll('.names th').map((name) => name.text())).toEqual(['', 'v2', 'v1'])
    expect(rows(wrapper)).toEqual([
      ['0x10', '0', '3'],
      ['0x20', '3', '1'],
      ['No value', '1', '0']
    ])
    await router.push(`${path}&as=shares`)
    await flushPromises()
    expect(rows(wrapper)[1]).toEqual(['0x20', '75%', '25%'])
    await router.push(`${path}&as=shares&known=1`)
    await flushPromises()
    expect(rows(wrapper)).toEqual([
      ['0x10', '0%', '75%'],
      ['0x20', '100%', '25%']
    ])
    expect(answers.Census).toHaveBeenCalledTimes(1)
  })

  it('says a flag in words, apart from no value', async () => {
    const values = [
      { value: '1', count: 2 },
      { value: '0', count: 1 }
    ]
    answers.Census = () => ({
      census: [{ commit: commits[0], analyzed: true, total: 4, without: 1, values }]
    })
    const { wrapper } = await open(CensusView, '/census?branch=main&at=/::CARS&prop=is_sold')
    expect(rows(wrapper).map(([legend]) => legend)).toEqual([
      'Is sold: yes',
      'Is sold: no',
      'No value'
    ])
  })

  it('does not show the numbers of a commit that is partly analyzed', async () => {
    const partial = { ...census[1], analyzed: false, values: [{ value: '99', count: 4 }] }
    answers.Census = () => ({ census: [census[0], partial] })
    const { router, wrapper } = await open(CensusView, path)
    expect(wrapper.text()).toContain('1 of 2 commits are partly analyzed')
    expect(rows(wrapper)).toEqual([
      ['0x20', '3', '–'],
      ['No value', '1', '–']
    ])
    expect(wrapper.findAll('tfoot td').map((total) => total.text())).toEqual(['4', '?'])
    expect(wrapper.text()).not.toContain('This list is not complete')

    answers.CensusItems = () => ({ censusItems: { next: null, items: [] } })
    await router.push(`${path}&in=c1&value=99`)
    await flushPromises()
    expect(wrapper.text()).toContain('Partly analyzed: v1. This list is not complete')
  })

  it('tells nothing to count from nothing analyzed', async () => {
    const none = { commit: commits[0], analyzed: true, total: 0, without: 0, values: [] }
    answers.Census = () => ({ census: [none] })
    expect((await open(CensusView, path)).wrapper.text()).toContain('Nothing to count in /usr')
    answers.Census = () => ({ census: [{ ...none, analyzed: false }] })
    const { wrapper } = await open(CensusView, path)
    expect(wrapper.text()).toContain('1 of 1 commits are partly analyzed')
    expect(wrapper.text()).not.toContain('Nothing to count')
  })

  it('puts the given commits in the order of their branch', async () => {
    const { wrapper } = await open(CensusView, path.replace('branch=main', 'commit=c2&commit=c1'))
    expect(wrapper.findAll('.names th').map((name) => name.text())).toEqual(['', 'v1', 'v2'])
    expect(wrapper.find('.groups').exists()).toBe(false)
  })

  it('groups the commits by branch, in the order of the branches', async () => {
    const other = { ...census[1], commit: { hash: 'c3', name: 'v3', date: '1999' } }
    // An update of an old release, after the next one
    const old = { ...census[1], commit: { ...commits[0], date: '2023' } }
    answers.Census = () => ({ census: [census[0], other, old] })
    const span = 'commit=c2&commit=c3&commit=c1'
    const { wrapper } = await open(CensusView, path.replace('branch=main', span))
    expect(wrapper.findAll('.names th').map((name) => name.text())).toEqual(['', 'v1', 'v2', 'v3'])
    expect(
      wrapper.findAll('.groups th').map((group) => [group.text(), group.attributes('colspan')])
    ).toEqual([
      ['Branch', undefined],
      ['main', '2'],
      ['other', '1']
    ])
    expect(rows(wrapper)[0]).toEqual(['0x10', '3', '0', '3'])
  })

  it('adds a whole branch to the one that is shown', async () => {
    answers.FetchCommitHistory = () => ({ fetchCommitHistory: [commits[2], commits[1]] })
    const { router, wrapper } = await open(CensusView, path)
    await wrapper.findComponent({ name: 'CommitPicker' }).vm.$emit('pick', ['c3', 'c2'])
    await flushPromises()
    expect(router.currentRoute.value.query).toMatchObject({
      commit: ['c2', 'c1', 'c3'],
      prop: 'unit_price'
    })
  })

  it('counts in several directories, only the items that have some values', async () => {
    const url =
      '/census?branch=main&at=/bin::CARS&also=/usr/bin&where=is_sold:1&where=is_sold&prop=is_sold'
    const { router, wrapper } = await open(CensusView, url)
    expect(answers.Census).toHaveBeenCalledWith(
      expect.objectContaining({
        of: expect.objectContaining({
          items: '/bin::CARS',
          also: ['/usr/bin'],
          where: [
            { prop: 'is_sold', value: '1' },
            { prop: 'is_sold', value: null }
          ]
        })
      })
    )
    const filters = wrapper.findAll('.filters .n-tag')
    expect(filters.map((filter) => filter.text())).toEqual(['Is sold: yes', 'Is sold: No value'])
    await filters[1].find('.n-tag__close').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.query).toMatchObject({
      where: ['is_sold:1'],
      also: ['/usr/bin']
    })

    const directories = wrapper.find('.directory input')
    expect((directories.element as HTMLInputElement).value).toBe('/bin, /usr/bin')
    await directories.setValue('/usr/sbin, /a,b')
    await directories.trigger('change')
    await flushPromises()
    expect(router.currentRoute.value.query).toMatchObject({
      at: '/usr/sbin::CARS',
      also: ['/a,b'],
      where: ['is_sold:1']
    })
  })

  it('leaves out what is further down', async () => {
    const { router, wrapper } = await open(CensusView, path)
    await wrapper.find('.form .n-checkbox').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.query).toMatchObject({ at: '/usr::BOXES', direct: '1' })
    expect(answers.Census).toHaveBeenLastCalledWith(
      expect.objectContaining({ of: expect.objectContaining({ direct: true }) })
    )
  })

  it('offers the values that the items have as a filter', async () => {
    const { router, wrapper } = await open(CensusView, '/census?branch=main&at=/::SEALS&prop=mode')
    const pick = async (kind: string, value: string) => {
      await wrapper
        .findAllComponents({ name: 'Select' })
        .find((select) => select.classes(kind))!
        .vm.$emit('update:value', value)
      await flushPromises()
    }
    await pick('filter-prop', 'mode')
    await pick('filter-value', '=32')
    expect(router.currentRoute.value.query).toMatchObject({ where: ['mode:32'] })
    await pick('filter-prop', 'mode')
    await pick('filter-value', 'without')
    expect(router.currentRoute.value.query.where).toEqual(['mode:32', 'mode'])
  })

  it('lists the files of a segment', async () => {
    answers.CensusItems = vi.fn(() => ({
      censusItems: { next: null, items: [{ selector: '/usr/a::BOXES/top' }] }
    }))
    const { router, wrapper, links } = await open(CensusView, path)
    // The last layer of the first bar: the items without a value
    await wrapper.findAll('.bars td')[0].findAll('.segment')[1].trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.query).toMatchObject({ in: 'c2', prop: 'unit_price' })
    expect(answers.CensusItems).toHaveBeenCalledWith(
      expect.objectContaining({ commit: 'c2', value: null })
    )
    expect(wrapper.text()).toContain('Unit price: No value, in v2')
    expect(links()).toContain('/inspect/c2?branch=main&at=/usr&select=a')
  })

  it('lists what changed between two commits, one way or the other', async () => {
    answers.CensusTransitions = () => ({
      censusChanges: {
        transitions: [
          { from: '32', to: '16', count: 2 },
          { from: '16', to: null, count: 1 }
        ]
      }
    })
    answers.CensusChanges = vi.fn(() => ({
      censusChanges: {
        next: null,
        items: [{ selector: '/usr/a::BOXES/top', from: '16', to: null }]
      }
    }))
    const { router, wrapper, links } = await open(CensusView, `${path}&base=c1&target=c2`)
    expect(wrapper.text()).toContain('0x10 → No value')
    expect(links()).toContain('/inspect/c1/vs/c2?branch=main&at=/usr&select=a')

    await wrapper.findAll('.transitions button')[1].trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.query).toMatchObject({ was: '16', base: 'c1' })
    expect(answers.CensusChanges).toHaveBeenLastCalledWith(
      expect.objectContaining({ only: { from: '16', to: null } })
    )
  })

  it('links what is attached to a directory to its own list', async () => {
    answers.CensusItems = () => ({
      censusItems: { next: null, items: [{ selector: '/::SEALS/%2Fusr%2Fa' }] }
    })
    const { links } = await open(CensusView, '/census?branch=main&at=/::SEALS&in=c1&value=')
    expect(links()).toContain('/inspect/c1?branch=main&at=/::SEALS&select=%2Fusr%2Fa&filter=/usr/a')
  })

  it('does not ask for what the manifests exclude', async () => {
    const { wrapper } = await open(CensusView, '/census?branch=main&at=/::MARKS&below=x')
    expect(wrapper.text()).toContain('Nothing can be that far below')
    expect(answers.Census).not.toHaveBeenCalled()
  })
})
