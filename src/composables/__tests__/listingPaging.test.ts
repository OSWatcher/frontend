import { describe, it, expect, vi, beforeEach } from 'vitest'
import { effectScope } from 'vue'
import { flushPromises } from '@vue/test-utils'
import { useFilesystemInspector } from '@/composables/useFilesystemInspector'
import { useRegistryInspector } from '@/composables/useRegistryInspector'

type Variables = {
  path: string
  where: { hash: string }
  first?: number
  treesAfter?: string | null
  keysAfter?: string | null
}
type Operation = { query: { definitions: { name: { value: string } }[] }; variables: Variables }

const { query } = vi.hoisted(() => ({ query: vi.fn() }))
vi.mock('@/graphql-client', () => ({ default: { query } }))

const TOTAL = 13506
const API_MAX = 5000
const commit = { hash: 'commit', name: 'commit' }
let listings: string[]
let onListing: (hash: string) => void
let onTraverse: () => Promise<void> | void

// Pages like the API: at most 5000 edges, and hasNextPage is false when `first` is missing
function page(first?: number, after?: string | null) {
  const start = after ? Number(after) + 1 : 0
  const length = Math.max(0, Math.min(first ?? API_MAX, API_MAX, TOTAL - start))
  return {
    pageInfo: {
      hasNextPage: first !== undefined && start + first < TOTAL,
      endCursor: length ? String(start + length - 1) : null
    },
    edges: Array.from({ length }, (_, i) => ({
      properties: { name: `entry${start + i}` },
      node: { hash: `${start + i}` }
    }))
  }
}

beforeEach(() => {
  listings = []
  onListing = onTraverse = () => {}
  query.mockImplementation(async ({ query, variables }: Operation) => {
    const { path, where, first, treesAfter, keysAfter } = variables
    switch (query.definitions[0].name.value) {
      case 'GetFsRoot':
        return {
          data: { commits: [{ filesystemConnection: { edges: [{ node: { hash: '/' } }] } }] }
        }
      case 'TraversePath':
        await onTraverse()
        return { data: { traversePath: path } }
      case 'HasWinReg':
        return { data: { blobs: [{ has_winreg: { hash: 'key' } }] } }
      case 'ListEntriesForTree':
        listings.push(where.hash)
        onListing(where.hash)
        return where.hash === '/'
          ? { data: { trees: [{}] } }
          : { data: { trees: [{ child_treesConnection: page(first, treesAfter) }] } }
      default:
        return { data: { winRegKeys: [{ child_keysConnection: page(first, keysAfter) }] } }
    }
  })
})

describe('directory or key with more entries than one API page', () => {
  it('lists every folder once', async () => {
    const { entries } = useFilesystemInspector(
      'single',
      'unified',
      commit,
      undefined,
      undefined,
      '/WinSxS'
    )
    await flushPromises()
    expect(new Set(entries.value.map((e) => e.name)).size).toBe(TOTAL)
    expect(entries.value).toHaveLength(TOTAL)
  })

  it('lists every registry key once', async () => {
    const { entries } = useRegistryInspector('single', 'unified', commit)
    await flushPromises()
    expect(new Set(entries.value.map((e) => e.name)).size).toBe(TOTAL)
    expect(entries.value).toHaveLength(TOTAL)
  })

  it('stops paging when the user opens another directory', async () => {
    const fs = useFilesystemInspector('single', 'unified', commit)
    await flushPromises()
    onListing = (hash) => {
      if (hash === '/WinSxS') fs.navigateToDirectory('/')
    }
    await fs.navigateToDirectory('/WinSxS')
    await flushPromises()
    expect(listings.filter((hash) => hash === '/WinSxS')).toHaveLength(1)
    expect(fs.currentPath.value).toBe('/')
  })

  it('does not list a directory that was left while its path was resolved', async () => {
    const fs = useFilesystemInspector('single', 'unified', commit)
    await flushPromises()
    onTraverse = () => fs.navigateToDirectory('/')
    await fs.navigateToDirectory('/WinSxS')
    expect(listings).not.toContain('/WinSxS')
  })

  it('stops paging when the inspector is closed', async () => {
    const scope = effectScope()
    onListing = () => scope.stop()
    scope.run(() =>
      useFilesystemInspector('single', 'unified', commit, undefined, undefined, '/WinSxS')
    )
    await flushPromises()
    expect(listings).toEqual(['/WinSxS'])
  })
})
