import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { NDataTable } from 'naive-ui'
import type { VNode } from 'vue'
import PDBInspector from '@/components/PDBInspector.vue'
import RegistryInspector from '@/components/RegistryInspector.vue'
import InspectorView from '@/views/InspectorView.vue'
import { useRegistryInspector } from '@/composables/useRegistryInspector'

type Operation = {
  query: { definitions: { name: { value: string } }[] }
  variables: { path: string; tree_hash: string; where: { hash: string } }
}

const { query } = vi.hoisted(() => ({ query: vi.fn() }))
vi.mock('@/graphql-client', () => ({ default: { query } }))
vi.mock('@/components/MonacoStructDiff.vue', () => ({ default: { template: '<i />' } }))
vi.mock('@/components/MonacoStructView.vue', () => ({ default: { template: '<i />' } }))

const commit = { hash: 'commit', name: 'commit' }
let failing: string
let missingHive: string

beforeEach(() => {
  setActivePinia(createPinia())
  failing = missingHive = ''
  query.mockImplementation(async ({ query, variables }: Operation) => {
    const operation = query.definitions[0].name.value
    if (operation === failing) throw new Error('Backend is down')
    switch (operation) {
      case 'GetFsRoot': {
        const { hash } = variables.where
        return { data: { commits: [{ filesystemConnection: { edges: [{ node: { hash } }] } }] } }
      }
      case 'TraversePath': {
        const { path, tree_hash } = variables
        return { data: { traversePath: path === missingHive ? null : `${tree_hash}:${path}` } }
      }
      case 'HasWinReg':
        return { data: { blobs: [{ has_winreg: { hash: variables.where.hash } }] } }
      case 'GetBlobsWithSymbols':
        return { data: { getBlobsWithSymbols: [{ blob_hash: 'b', blob_path: '/ntdll.dll' }] } }
      case 'FetchStructs': {
        const has_structConnection = {
          edges: [{ properties: { name: '_PEB' }, node: { hash: 's', size: 8, kind: 'struct' } }]
        }
        return { data: { blobs: [{ has_structConnection }] } }
      }
      case 'getCommitCapabilities':
        return { data: { getCommitExtractedDataLabels: ['WinRegKey'] } }
      default:
        return { data: {} }
    }
  })
})

describe('backend failures', () => {
  it('shows an error when the binaries with symbols cannot be loaded', async () => {
    failing = 'GetBlobsWithSymbols'
    const wrapper = mount(PDBInspector, { props: { mode: 'single', commit } })
    await flushPromises()
    expect(wrapper.text()).toContain('Backend is down')
    expect(wrapper.text()).not.toContain('does not contain')
  })

  it('shows an error when the registry hives cannot be loaded', async () => {
    failing = 'HasWinReg'
    const wrapper = mount(RegistryInspector, { props: { mode: 'single', commit } })
    await flushPromises()
    expect(wrapper.text()).toContain('Backend is down')
    expect(wrapper.text()).not.toContain('does not contain')
  })

  it('loads the struct fields again after a failure', async () => {
    const alert = vi.fn()
    vi.stubGlobal('alert', alert)
    failing = 'FetchStructFields'
    const wrapper = mount(PDBInspector, {
      props: { mode: 'single', commit, targetPdbTab: 'structs' }
    })
    await flushPromises()
    const fieldRequests = () =>
      query.mock.calls.filter(([op]) => op.query.definitions[0].name.value === 'FetchStructFields')
        .length
    const before = fieldRequests()
    // The virtual list renders no rows without a layout engine, so click the cell vnode
    const click = async () => {
      const { columns, data } = wrapper.findComponent(NDataTable).props()
      const nameColumn = columns.find((c) => 'key' in c && c.key === 'name') as unknown as {
        render: (row: object) => VNode
      }
      nameColumn.render(data![0]).props!.onClick()
      await flushPromises()
    }
    await click()
    await click()
    expect(alert).toHaveBeenCalledTimes(2)
    expect(fieldRequests() - before).toBe(2)
  })

  it('offers a retry when the tabs of a commit cannot be checked', async () => {
    failing = 'getCommitCapabilities'
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/inspect/:commitHash', component: InspectorView }]
    })
    await router.push('/inspect/commit')
    const wrapper = mount(InspectorView, {
      global: { plugins: [router], stubs: { FilesystemInspector: true, RegistryInspector: true } }
    })
    await flushPromises()
    failing = ''
    await wrapper.find('.capabilities-loading button').trigger('click')
    await flushPromises()
    expect(wrapper.findAll('.n-tabs-tab').map((tab) => tab.text())).toContain('Registry')
  })
})

describe('commit without one of the registry hives', () => {
  it('compares the other hives with their counterpart', async () => {
    missingHive = '/Windows/System32/config/SAM'
    const { availableHives, error } = useRegistryInspector(
      'comparison',
      'unified',
      undefined,
      { hash: 'base', name: 'base' },
      { hash: 'diffee', name: 'diffee' }
    )
    await flushPromises()
    expect(error.value).toBeNull()
    expect(availableHives.value).toHaveLength(4)
    for (const hive of availableHives.value) {
      expect(hive).toMatchObject({ diffeeHash: hive.hash.replace('base:', 'diffee:') })
    }
  })
})
