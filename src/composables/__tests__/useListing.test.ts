import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, reactive, type EffectScope } from 'vue'
import type { Commits } from '@/resources/api'
import { Catalog } from '@/resources/catalog'
import { MANIFESTS, answers, node, query, resetApi } from '@/tests/toyApi'
import { readState } from '../useInspectorRoute'
import { useListing } from '../useListing'

vi.mock('@/graphql-client', async () => ({
  default: { query: (await import('@/tests/toyApi')).query }
}))

const catalog = new Catalog(MANIFESTS)
let scope: EffectScope

beforeEach(() => {
  resetApi()
  scope = effectScope()
})
afterEach(() => scope.stop())

function list(patch: object, commits: Commits = { base: null, target: 'new' }, nested = true) {
  const state = reactive({ ...readState({}), ...patch })
  const listing = scope.run(() =>
    useListing(
      catalog,
      () => commits,
      () => state,
      nested
    )
  )!
  const lines = () =>
    listing.items.value.map((item) => {
      const indent = '  '.repeat(item.depth)
      if (item.type === 'row') return indent + item.row.name
      if (item.type === 'group') return `${indent}${item.title}:`
      return `${indent}[${item.level.error || (item.level.next ? 'more' : 'empty')}]`
    })
  return { state, listing, lines }
}

/** Files named f0, f1..., page by page */
function manyFiles(count: number) {
  return ({ first, after, nameContains }: any) => {
    const start = Number(after ?? 0)
    const items = Array.from({ length: count }, (_, i) => `f${i}`)
      .filter((name) => name.includes(nameContains ?? ''))
      .slice(start, start + first)
      .map((name) => ({ name, node: node('File', name) }))
    const next = start + first < count ? String(start + first) : null
    return { children: { next, totalCount: count, items } }
  }
}

describe('a listing of one commit', () => {
  it('lists one page, then as many items as the URL says', async () => {
    answers.Children = manyFiles(1800)
    const { state, listing } = list({})
    await flushPromises()
    expect(listing.root.value.rows).toHaveLength(500)
    state.rows = 1000
    await flushPromises()
    expect(listing.root.value.rows.map(({ name }) => name)[999]).toBe('f999')
    expect(listing.root.value.total).toBe(1800)
  })

  it('reads on until it finds the selected item', async () => {
    answers.Children = manyFiles(1800)
    const { listing } = list({ select: 'f1700' })
    await flushPromises()
    expect(listing.root.value.rows).toHaveLength(1800)
  })

  it('shows what is below the opened items, once their parent is there', async () => {
    const tree: Record<string, unknown[]> = {
      root: [
        { name: 'etc', node: node('Dir', 'etc', {}, true) },
        { name: 'init', node: node('File', 'init') }
      ],
      etc: [{ name: 'ssh', node: node('Dir', 'ssh', {}, true) }],
      ssh: [{ name: 'config', node: node('File', 'config') }]
    }
    answers.Children = ({ of }) => ({
      children: { next: null, items: tree[of.hash ?? 'root'] }
    })
    const { state, lines } = list({ open: ['etc', 'etc/ssh'] })
    await flushPromises()
    expect(lines()).toEqual(['etc', '  ssh', '    config', 'init'])
    state.open = ['etc']
    expect(lines()).toEqual(['etc', '  ssh', 'init'])
  })

  it('says when an opened item fails, and tries again', async () => {
    answers.Children = ({ of }) => {
      if (of.hash) throw new Error('Socket closed')
      return {
        children: { next: null, items: [{ name: 'etc', node: node('Dir', 'etc', {}, true) }] }
      }
    }
    const { listing, lines } = list({ open: ['etc'] })
    await flushPromises()
    expect(lines()).toEqual(['etc', '  [Socket closed]'])
    answers.Children = () => ({ children: { next: null, items: [] } })
    listing.retry(listing.openRows.value[0])
    await flushPromises()
    expect(lines()).toEqual(['etc', '  [empty]'])
  })

  it('drops the answer for a place already left', async () => {
    let answerSlow = () => {}
    answers.Children = ({ of }) => {
      const answer = {
        children: { next: null, items: [{ name: `in ${of.selector}`, node: node('File', 'x') }] }
      }
      return of.selector === '/slow'
        ? new Promise((resolve) => (answerSlow = () => resolve(answer)))
        : answer
    }
    const { state, lines } = list({ at: '/slow' })
    state.at = '/fast'
    await flushPromises()
    answerSlow()
    await flushPromises()
    expect(lines()).toEqual(['in /fast'])
  })

  it('says when the place does not exist', async () => {
    answers.Children = () => ({ children: null })
    const { listing } = list({ at: '/nope' })
    await flushPromises()
    expect(listing.root.value.error).toContain('does not exist')
  })
})

describe('a listing of two commits', () => {
  const commits = { base: 'old', target: 'new' }

  it('lets the API filter the diff by name', async () => {
    answers.Diff = ({ nameContains }) => {
      expect(nameContains).toBe('ALPHA')
      const item = { status: 'ADDED', kind: 'File', names: ['alphabet'], after: node('File', 'a') }
      return { diff: { next: null, totalCount: 1, items: [item] } }
    }
    const { listing, lines } = list({ filter: 'ALPHA' }, commits)
    await flushPromises()
    expect(lines()).toEqual(['alphabet'])
    expect(listing.root.value.total).toBe(1)
  })

  it('puts the kinds that look the same in groups, in the order of the manifest', async () => {
    const change = (kind: string, name: string) => ({
      status: 'ADDED',
      kind,
      names: [name],
      after: node(kind, `${kind} ${name}`)
    })
    // The API sorts by name, whatever the kind is
    const pages: Record<string, object> = {
      root: { next: null, items: [change('Car', 'car')] },
      car: {
        next: 'more',
        items: [
          change('CarFrontDoor', 'a'),
          change('CarSeat', 'a'),
          change('CarFrontDoor', 'b'),
          change('CarSeat', 'c')
        ]
      }
    }
    answers.Diff = ({ target }) => ({ diff: pages[target.hash ? 'car' : 'root'] })
    const { listing, lines } = list({ at: '/f::CARS', open: ['car'] }, commits)
    await flushPromises()
    expect(lines()).toEqual([
      'car',
      '  Seat:',
      '  a',
      '  c',
      '  Front door:',
      '  a',
      '  b',
      '  [more]'
    ])
    const keys = listing.items.value.map(({ key }) => key)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('compares an item that is only on one side with nothing', async () => {
    answers.Diff = ({ base, target }) => {
      const isRoot = target.selector === '/'
      const item = isRoot
        ? { kind: 'Dir', names: ['plugins'], after: node('Dir', 'plugins-hash') }
        : { kind: 'File', names: ['a'], after: node('File', 'a') }
      if (!isRoot) {
        // By kind: in the old commit, this name can be a file
        expect(base).toEqual({ commit: 'old', selector: '/plugins', kind: 'Dir' })
        expect(target).toEqual({ kind: 'Dir', hash: 'plugins-hash' })
      }
      return { diff: { next: null, items: [{ status: 'ADDED', ...item }] } }
    }
    const { lines } = list({ open: ['plugins'] }, commits)
    await flushPromises()
    expect(lines()).toEqual(['plugins', '  a'])
    expect(query).toHaveBeenCalledTimes(2)
  })
})
