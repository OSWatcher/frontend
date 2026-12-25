import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import InspectorView from '@/views/InspectorView.vue'

type Operation = {
  query: { definitions: { name: { value: string } }[] }
  variables: { commitHash: string; where: { hash: string } }
}

const { query } = vi.hoisted(() => ({ query: vi.fn() }))
vi.mock('@/graphql-client', () => ({ default: { query } }))
vi.mock('@/components/PDBInspector.vue', () => ({ default: { template: '<i />' } }))

let answerSlow: () => void

function slow<T>(response: T): Promise<T> {
  return new Promise((resolve) => {
    answerSlow = () => resolve(response)
  })
}

query.mockImplementation(async ({ query, variables }: Operation) => {
  if (query.definitions[0].name.value === 'getCommitCapabilities') {
    return variables.commitHash === 'windows'
      ? slow({ data: { getCommitExtractedDataLabels: ['WinRegKey', 'Symbol'] } })
      : { data: { getCommitExtractedDataLabels: ['Tree', 'Blob'] } }
  }
  const { hash } = variables.where
  const response = { data: { commits: [{ hash, name: `name-${hash}` }] } }
  return hash === 'slow' ? slow(response) : response
})

async function open(path: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/inspect/:commitHash', component: InspectorView }]
  })
  await router.push(path)
  const wrapper = mount(InspectorView, {
    global: {
      plugins: [router],
      stubs: { FilesystemInspector: true, RegistryInspector: true }
    }
  })
  await flushPromises()
  return { router, wrapper }
}

describe('InspectorView after navigating to another commit', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('ignores the capabilities of the previous commit', async () => {
    const { router, wrapper } = await open('/inspect/windows')
    await router.push('/inspect/ubuntu')
    await flushPromises()
    answerSlow()
    await flushPromises()
    expect(wrapper.findAll('.n-tabs-tab').map((tab) => tab.text())).toEqual(['Filesystem'])
  })

  it('ignores the details of the previous commit', async () => {
    const { router, wrapper } = await open('/inspect/slow')
    await router.push('/inspect/ubuntu')
    await flushPromises()
    answerSlow()
    await flushPromises()
    expect(wrapper.find('.commit-name').text()).toBe('name-ubuntu')
  })
})
