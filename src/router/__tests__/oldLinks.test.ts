import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { answers, resetApi } from '@/tests/toyApi'
import { redirectOldLink } from '../oldLinks'

vi.mock('@/graphql-client', async () => ({
  default: { query: (await import('@/tests/toyApi')).query }
}))
vi.mock('@/renderers/struct/StructRenderer.vue', () => ({ default: {} }))

beforeEach(() => {
  setActivePinia(createPinia())
  resetApi()
})

async function open(path: string) {
  const component = { template: '<i />' }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/inspect/:commitHash', component, beforeEnter: redirectOldLink },
      { path: '/inspect/:baseHash/vs/:diffeeHash', component, beforeEnter: redirectOldLink }
    ]
  })
  await router.push(path)
  const { path: at, query } = router.currentRoute.value
  return { path: at, ...query }
}

describe('links of the previous version', () => {
  it('open a directory with a selected file', async () => {
    expect(await open('/inspect/a?branch=b&directory=/etc/ssh&highlight=sshd_config')).toEqual({
      path: '/inspect/a',
      branch: 'b',
      at: '/etc/ssh',
      select: 'sshd_config'
    })
    expect(await open('/inspect/a?path=/etc')).toEqual({ path: '/inspect/a', at: '/etc' })
  })

  it('open an item of a table', async () => {
    const link = '/inspect/a?tab=pdb&pdbTab=symbols&blobPath=/bin/kernel&symbolName=Open:File'
    expect(await open(link)).toEqual({
      path: '/inspect/a',
      at: '/bin/kernel::MARKS',
      filter: 'Open:File',
      select: 'Open%3AFile'
    })
  })

  it('open an item of a custom renderer, when comparing', async () => {
    const link = '/inspect/a/vs/b?tab=pdb&pdbTab=structs&blobPath=/bin/kernel&structName=_FOO'
    expect(await open(link)).toEqual({
      path: '/inspect/a/vs/b',
      at: '/bin/kernel::LAYOUTS',
      filter: '_FOO',
      open: ['_FOO']
    })
  })

  it('open a tree by the name of its file', async () => {
    const root = { name: 'HIVE', node: { hasChildren: true } }
    answers.Resources = () => ({
      resources: { next: null, items: [{ path: '/cfg/SOFTWARE', hash: 'h', rel: 'BOXES', root }] }
    })
    const link = '/inspect/a?tab=registry&regHive=Software&regPath=/Microsoft/NT&regHighlight=Name'
    expect(await open(link)).toEqual({
      path: '/inspect/a',
      at: '/cfg/SOFTWARE::BOXES/HIVE/Microsoft/NT',
      select: 'Name'
    })
    expect(await open('/inspect/a?tab=registry')).toMatchObject({ at: '/cfg/SOFTWARE::BOXES/HIVE' })
  })

  it('still open the commit when the API fails, and new links are left alone', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    answers.Manifests = () => Promise.reject(new Error('down'))
    expect(await open('/inspect/a?branch=b&directory=/etc')).toEqual({
      path: '/inspect/a',
      branch: 'b'
    })
    expect(await open('/inspect/a?at=/etc')).toEqual({ path: '/inspect/a', at: '/etc' })
  })
})
