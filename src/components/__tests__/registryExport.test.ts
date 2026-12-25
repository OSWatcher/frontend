import { it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { NDropdown } from 'naive-ui'
import RegistryInspector from '@/components/RegistryInspector.vue'
import { downloadJsonFile } from '@/utils/exportDiff'

type Operation = { query: { definitions: { name: { value: string } }[] } }

const { query } = vi.hoisted(() => ({ query: vi.fn() }))
vi.mock('@/graphql-client', () => ({ default: { query } }))
vi.mock('@/utils/exportDiff', async (original) => ({
  ...(await original<typeof import('@/utils/exportDiff')>()),
  downloadJsonFile: vi.fn()
}))

query.mockImplementation(async ({ query }: Operation) => {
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
      const item = {
        path: 'Key/Name',
        type: 'WinRegValue',
        status: 'MOD',
        old_props: { hash: '1', properties: { type: 'REG_SZ', value: 'old' } },
        new_props: { hash: '2', properties: { type: 'REG_EXPAND_SZ', value: '' } }
      }
      return { data: { diffNodesAt: { total_count: 1, items: [item] } } }
    }
  }
})

it('exports the values of a full hive diff', async () => {
  const wrapper = mount(RegistryInspector, {
    props: {
      mode: 'comparison',
      baseCommit: { hash: 'a', name: 'a' },
      diffeeCommit: { hash: 'b', name: 'b' }
    }
  })
  await flushPromises()

  const options = wrapper.findComponent(NDropdown).props('options')!
  const full = options.find((option) => option.key === 'full') as unknown as {
    props: { onClick: () => void }
  }
  full.props.onClick()
  await flushPromises()

  expect(vi.mocked(downloadJsonFile).mock.calls[0][0].entries).toEqual([
    {
      path: 'Key/Name',
      name: 'Name',
      type: 'value',
      status: 'MOD',
      valueType: 'REG_EXPAND_SZ',
      value: '',
      baseValue: 'old',
      diffeeValue: '',
      baseValueType: 'REG_SZ',
      diffeeValueType: 'REG_EXPAND_SZ'
    }
  ])
})
