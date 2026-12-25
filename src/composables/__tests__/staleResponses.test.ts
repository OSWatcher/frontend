import { describe, it, expect, vi, beforeEach } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { useFilesystemInspector } from '@/composables/useFilesystemInspector'
import { useRegistryInspector } from '@/composables/useRegistryInspector'
import { usePDBInspector } from '@/composables/usePDBInspector'

type Operation = {
  query: { definitions: { name: { value: string } }[] }
  variables: {
    path: string
    blobHash: string
    after: string | null
    where: { hash: string }
  }
}

const { query } = vi.hoisted(() => ({ query: vi.fn() }))
vi.mock('@/graphql-client', () => ({ default: { query } }))

const commit = { hash: 'commit', name: 'commit' }
let answerSlow: () => void

// Holds the response back until answerSlow() is called
function slow<T>(response: T): Promise<T> {
  return new Promise((resolve) => {
    answerSlow = () => resolve(response)
  })
}

function slowFailure(): Promise<never> {
  return new Promise((_, reject) => {
    answerSlow = () => reject(new Error('Backend is down'))
  })
}

function treeWith(name: string) {
  const child_blobsConnection = { edges: [{ properties: { name }, node: { hash: name } }] }
  return { data: { trees: [{ child_blobsConnection }] } }
}

function keyWith(name: string) {
  const child_keysConnection = { edges: [{ properties: { name }, node: { hash: name } }] }
  return { data: { winRegKeys: [{ child_keysConnection }] } }
}

function symbolsWith(name: string) {
  const has_symbolConnection = {
    totalCount: 2,
    edges: [{ properties: { name }, node: { address: '1' } }],
    pageInfo: { hasNextPage: true, endCursor: name }
  }
  return { data: { blobs: [{ has_symbolConnection }] } }
}

beforeEach(() => {
  query.mockImplementation(async ({ query, variables }: Operation) => {
    switch (query.definitions[0].name.value) {
      case 'GetFsRoot':
        return {
          data: { commits: [{ filesystemConnection: { edges: [{ node: { hash: '/' } }] } }] }
        }
      case 'TraversePath':
        return { data: { traversePath: variables.path } }
      case 'HasWinReg':
        return { data: { blobs: [{ has_winreg: { hash: variables.where.hash } }] } }
      case 'ListEntriesForTree': {
        const { hash } = variables.where
        return hash === '/slow' ? slow(treeWith('stale')) : treeWith('fresh')
      }
      case 'ListEntriesForKey': {
        const { hash } = variables.where
        return hash.endsWith('/SOFTWARE') ? slow(keyWith('stale')) : keyWith('fresh')
      }
      case 'FetchSymbolByName':
        return variables.blobHash === 'A' ? slowFailure() : symbolsWith('target')
      case 'GetBlobsWithSymbols':
        return {
          data: {
            getBlobsWithSymbols: ['A', 'B'].map((name) => ({
              blob_hash: name,
              blob_path: `/${name}`
            }))
          }
        }
      default: {
        const { blobHash, after } = variables
        const response = symbolsWith(`${blobHash}${after ? '-more' : ''}`)
        return blobHash === 'A' && (after || slowFirstPage) ? slow(response) : response
      }
    }
  })
})
let slowFirstPage = false

describe('responses that arrive after the user moved on', () => {
  it('does not jump back to a slow directory', async () => {
    const fs = useFilesystemInspector('single', 'unified', commit)
    await flushPromises()
    fs.navigateToDirectory('/slow')
    await flushPromises()
    await fs.navigateToDirectory('/')
    answerSlow()
    await flushPromises()
    expect(fs.currentPath.value).toBe('/')
    expect(fs.entries.value.map((e) => e.name)).toEqual(['fresh'])
  })

  it('does not list the previous hive under the selected one', async () => {
    const registry = useRegistryInspector('single', 'unified', commit)
    await flushPromises()
    const system = registry.availableHives.value.find((h) => h.mountPath.endsWith('/SYSTEM'))!
    await registry.selectHive(system)
    answerSlow()
    await flushPromises()
    expect(registry.entries.value.map((e) => e.name)).toEqual(['fresh'])
  })

  it('does not list the previous binary symbols under the selected one', async () => {
    slowFirstPage = true
    const pdb = usePDBInspector('single', commit)
    await flushPromises()
    pdb.selectBlob(pdb.availableBlobs.value[0])
    await flushPromises()
    await pdb.selectBlob(pdb.availableBlobs.value[1])
    answerSlow()
    await flushPromises()
    expect(pdb.symbols.value.map((s) => s.name)).toEqual(['B'])
    expect(pdb.isLoading.value).toBe(false)
  })

  it('does not report the searched symbol of the selected binary as missing', async () => {
    slowFirstPage = false
    const pdb = usePDBInspector('single', commit, undefined, undefined, 'target')
    await flushPromises()
    pdb.selectBlob(pdb.availableBlobs.value[0])
    await flushPromises()
    await pdb.selectBlob(pdb.availableBlobs.value[1])
    answerSlow()
    await flushPromises()
    expect(pdb.symbols.value.map((s) => s.name)).toContain('target')
    expect(pdb.targetSymbolNotFound.value).toBe(false)
  })

  it('does not append the previous binary next page to the selected one', async () => {
    slowFirstPage = false
    const pdb = usePDBInspector('single', commit)
    await flushPromises()
    await pdb.selectBlob(pdb.availableBlobs.value[0])
    const atBottom = { target: { scrollTop: 90, clientHeight: 10, scrollHeight: 100 } }
    pdb.handleSymbolsScroll(atBottom as unknown as Event)
    await pdb.selectBlob(pdb.availableBlobs.value[1])
    answerSlow()
    await flushPromises()
    expect(pdb.symbols.value.map((s) => s.name)).toEqual(['B'])
  })
})
