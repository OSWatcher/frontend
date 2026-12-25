import { describe, it, expect, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { useFilesystemInspector } from '@/composables/useFilesystemInspector'
import { useRegistryInspector } from '@/composables/useRegistryInspector'

type Operation = {
  query: { definitions: { name: { value: string } }[] }
  variables: { options?: { limit?: number } }
}

const { query } = vi.hoisted(() => ({ query: vi.fn() }))
vi.mock('@/graphql-client', () => ({ default: { query } }))

const TOTAL = 4162
const base = { hash: 'base', name: 'base' }
const diffee = { hash: 'diffee', name: 'diffee' }

// Like the API, returns every item unless the caller sets a limit
query.mockImplementation(async ({ query, variables }: Operation) => {
  switch (query.definitions[0].name.value) {
    case 'GetFsRoot':
      return {
        data: { commits: [{ filesystemConnection: { edges: [{ node: { hash: 'root' } }] } }] }
      }
    case 'TraversePath':
      return { data: { traversePath: 'hive' } }
    case 'HasWinReg':
      return { data: { blobs: [{ has_winreg: { hash: 'key' } }] } }
    default: {
      const length = Math.min(TOTAL, variables.options?.limit ?? Infinity)
      const items = Array.from({ length }, (_, i) => ({
        path: `entry${i}`,
        type: 'Blob',
        status: 'NEW',
        old_props: null,
        new_props: { hash: `${i}`, properties: {} }
      }))
      return { data: { diffNodesAt: { total_count: TOTAL, items } } }
    }
  }
})

describe('diff of a directory or key with more than 1000 changes', () => {
  it('lists every filesystem change', async () => {
    const { entries } = useFilesystemInspector('comparison', 'unified', undefined, base, diffee)
    await flushPromises()
    expect(entries.value).toHaveLength(TOTAL)
  })

  it('lists every registry change', async () => {
    const { entries } = useRegistryInspector('comparison', 'unified', undefined, base, diffee)
    await flushPromises()
    expect(entries.value).toHaveLength(TOTAL)
  })
})
