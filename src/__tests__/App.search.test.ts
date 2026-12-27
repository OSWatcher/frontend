import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { enableAutoUnmount, mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '@/App.vue'

type Observer = {
  next: (result: object) => void
  error: (err: Error) => void
  complete: () => void
}

const { subscribe } = vi.hoisted(() => ({ subscribe: vi.fn() }))
vi.mock('@/graphql-client', async () => ({
  default: { query: (await import('@/tests/toyApi')).query, subscribe }
}))
vi.mock('@/renderers/struct/StructRenderer.vue', () => ({ default: {} }))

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
  const wrapper = mount(App, { global: { plugins: [router] }, attachTo: document.body })
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))
  await flushPromises()
  const input = document.querySelector<HTMLInputElement>('.search-modal input')!
  input.value = 'ntdll'
  input.dispatchEvent(new Event('input'))
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  await flushPromises()
  return { router, wrapper }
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
    const { router, wrapper } = await search('/inspect/aaa/vs/bbb?branch=main')
    const { input } = subscribe.mock.calls[0][0].variables
    expect(input.range.startRef).toBe('bbb')
    expect(input.kinds).toEqual(['Dir', 'File'])

    const match = { commit: { hash: 'ccc', name: 'c' }, selector: '/lib/ntdll.dll', kind: 'File' }
    observer.next({ data: { searchNamesStream: match } })
    observer.complete()
    await flushPromises()
    // Without a layout, the virtual list renders no row
    wrapper.findComponent({ name: 'DataTable' }).props('rowProps')(match).onClick()
    await flushPromises()
    expect(router.currentRoute.value.fullPath).toBe(
      '/inspect/ccc?branch=main&at=/lib&select=ntdll.dll&kind=File'
    )
  })

  it('searches again from its URL', async () => {
    await search('/inspect/abc?search=mouse&in=Registry&case=1')
    expect(subscribe.mock.calls[0][0].variables.input).toEqual({
      term: 'mouse',
      range: { startRef: 'abc', endRef: 'abc', direction: 'BACKWARD' },
      kinds: ['Box', 'Toy'],
      caseSensitive: true
    })
  })
})
