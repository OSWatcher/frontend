import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { enableAutoUnmount, mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '@/App.vue'

type Observer = { next: (result: object) => void; error: (err: Error) => void }

const { subscribe } = vi.hoisted(() => ({ subscribe: vi.fn() }))
vi.mock('@/graphql-client', () => ({
  default: { query: vi.fn().mockResolvedValue({ data: { commits: [] } }), subscribe }
}))

let observer: Observer

enableAutoUnmount(afterEach)
beforeEach(() => {
  setActivePinia(createPinia())
  document.body.innerHTML = ''
  subscribe.mockReset().mockReturnValue({
    subscribe: (o: Observer) => {
      observer = o
      return { unsubscribe: vi.fn() }
    }
  })
})

async function search(path: string) {
  const page = { template: '<i />' }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: page },
      { path: '/inspect/:commitHash', name: 'InspectorSingle', component: page },
      { path: '/inspect/:baseHash/vs/:diffeeHash', component: page }
    ]
  })
  await router.push(path)
  mount(App, { global: { plugins: [router] }, attachTo: document.body })
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))
  await flushPromises()
  const input = document.querySelector<HTMLInputElement>('.search-modal input')!
  input.value = 'ntdll'
  input.dispatchEvent(new Event('input'))
  input.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }))
  await flushPromises()
  return router
}

const modalText = () => document.querySelector('.search-modal')!.textContent

describe('search modal', () => {
  it('reports a failed search instead of "No results"', async () => {
    await search('/inspect/abc')
    observer.error(new Error('Socket closed'))
    await flushPromises()
    expect(modalText()).toContain('Search failed')
    expect(modalText()).not.toContain('No results found')
  })

  it('reports a missing branch instead of "No results"', async () => {
    await search('/')
    expect(subscribe).not.toHaveBeenCalled()
    expect(modalText()).toContain('No branch is selected')
    expect(modalText()).not.toContain('No results found')
  })

  it('searches from the compared commit and keeps the branch of a shared link', async () => {
    const router = await search('/inspect/aaa/vs/bbb?branch=windows')
    expect(subscribe.mock.calls[0][0].variables.input.commit_range.startRef).toBe('bbb')

    const searchStream = { type: 'FILESYSTEM', commit_hash: 'ccc', blob_path: '/Windows/ntdll.dll' }
    observer.next({ data: { searchStream } })
    await flushPromises()
    document.querySelector<HTMLElement>('.search-modal tbody tr')!.click()
    await flushPromises()
    expect(router.currentRoute.value.query.branch).toBe('windows')
  })
})
