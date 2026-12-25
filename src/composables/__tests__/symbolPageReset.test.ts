import { describe, it, expect, vi, afterEach } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { usePDBInspector } from '@/composables/usePDBInspector'
import { DiffStatus } from '@/graphql-types'

type Operation = {
  query: { definitions: { name: { value: string } }[] }
  variables: {
    commitHash: string
    baseNodeHash: string
    options: { offset: number; limit: number; status_filter?: string[] }
  }
}

const { query } = vi.hoisted(() => ({ query: vi.fn() }))
vi.mock('@/graphql-client', () => ({ default: { query } }))

query.mockImplementation(async ({ query, variables }: Operation) => {
  if (query.definitions[0].name.value === 'GetBlobsWithSymbols') {
    const blobs = ['big', 'small'].map((name) => ({
      blob_hash: `${name}-${variables.commitHash}`,
      blob_path: `/${name}`
    }))
    return { data: { getBlobsWithSymbols: blobs } }
  }
  const { offset, limit, status_filter } = variables.options
  const total = variables.baseNodeHash.startsWith('big') && !status_filter ? 33490 : 759
  const length = Math.max(0, Math.min(limit, total - offset))
  const items = Array.from({ length }, (_, i) => ({ path: `sym${i}`, status: 'DEL' }))
  return { data: { diffNodesAt: { total_count: total, items } } }
})

async function openPageSix() {
  const pdb = usePDBInspector(
    'comparison',
    undefined,
    { hash: 'A', name: 'A' },
    { hash: 'B', name: 'B' }
  )
  await flushPromises()
  pdb.handleSymbolsPageChange(6)
  await flushPromises()
  expect(pdb.symbols.value).toHaveLength(1000)
  return pdb
}

describe('symbol diff page', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns to the first page when another binary is selected', async () => {
    const pdb = await openPageSix()
    await pdb.selectComparisonBlobs(pdb.availableBlobs.value[1], pdb.diffeeAvailableBlobs.value[1])
    expect(pdb.symbols.value).toHaveLength(759)
  })

  it('returns to the first page when the status filter changes', async () => {
    const pdb = await openPageSix()
    vi.useFakeTimers()
    pdb.setSymbolsStatusFilter([DiffStatus.Del])
    await vi.advanceTimersByTimeAsync(1000)
    expect(pdb.symbols.value).toHaveLength(759)
  })
})
