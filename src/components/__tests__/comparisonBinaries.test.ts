import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { NSelect } from 'naive-ui'
import PDBInspector from '@/components/PDBInspector.vue'

type Operation = {
  query: { definitions: { name: { value: string } }[] }
  variables: { commitHash: string }
}

const { query } = vi.hoisted(() => ({ query: vi.fn() }))
vi.mock('@/graphql-client', () => ({ default: { query } }))
vi.mock('@/components/MonacoStructDiff.vue', () => ({ default: { template: '<i />' } }))
vi.mock('@/components/MonacoStructView.vue', () => ({ default: { template: '<i />' } }))

let binaries: Record<string, string[]>
let unchanged: string[]

beforeEach(() => {
  unchanged = []
  query.mockImplementation(async ({ query, variables }: Operation) => {
    if (query.definitions[0].name.value !== 'GetBlobsWithSymbols') {
      return { data: { diffNodesAt: { total_count: 0, items: [] } } }
    }
    const { commitHash } = variables
    const blobs = binaries[commitHash].map((blob_path) => ({
      blob_path,
      blob_hash: unchanged.includes(blob_path) ? blob_path : `${commitHash}${blob_path}`
    }))
    return { data: { getBlobsWithSymbols: blobs } }
  })
})

async function selectProps() {
  const wrapper = mount(PDBInspector, {
    props: {
      mode: 'comparison',
      baseCommit: { hash: 'base', name: 'base' },
      diffeeCommit: { hash: 'diffee', name: 'diffee' }
    }
  })
  await flushPromises()
  const { options, value } = wrapper.findComponent(NSelect).props()
  return { value, paths: options!.map((option) => option.value) }
}

describe('binary dropdown in comparison mode', () => {
  it('offers and preselects only binaries present in both commits', async () => {
    binaries = {
      base: ['/WinSxS/1.0/ntdll.dll', '/System32/ntdll.dll'],
      diffee: ['/WinSxS/2.0/ntdll.dll', '/System32/ntdll.dll']
    }
    expect(await selectProps()).toEqual({
      value: '/System32/ntdll.dll',
      paths: ['/System32/ntdll.dll']
    })
  })

  it('selects nothing when no binary exists in both commits', async () => {
    binaries = { base: ['/WinSxS/1.0/ntdll.dll'], diffee: ['/WinSxS/2.0/ntdll.dll'] }
    expect(await selectProps()).toEqual({ value: null, paths: [] })
  })

  it('does not claim missing debug info when a binary was only added', async () => {
    binaries = { base: ['/ntdll.dll'], diffee: ['/ntdll.dll', '/new.dll'] }
    unchanged = ['/ntdll.dll']
    expect(await selectProps()).toEqual({ value: null, paths: [] })
  })
})
