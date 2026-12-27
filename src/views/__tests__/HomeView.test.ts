import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { resetApi } from '@/tests/toyApi'
import HomeView from '../HomeView.vue'

vi.mock('@/graphql-client', async () => ({
  default: { query: (await import('@/tests/toyApi')).query }
}))
vi.mock('@/renderers/struct/StructRenderer.vue', () => ({ default: {} }))

const history = [
  { hash: 'b', name: 'v2', date: '2021-01-01', description: '', next: [] },
  { hash: 'a', name: 'v1', date: '2020-01-01', description: '', next: [{ hash: 'b' }] }
]

beforeEach(() =>
  resetApi({
    FetchBranches: () => ({ branches: [{ name: 'main', tracks: { hash: 'b', name: 'v2' } }] }),
    FetchCommitHistory: () => ({ fetchCommitHistory: history })
  })
)

it('keeps the selected commits in the URL', async () => {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', name: 'home', component: HomeView }]
  })
  await router.push('/?branch=main&commit=other')
  const wrapper = mount(HomeView, { global: { plugins: [router] } })
  await flushPromises()
  const selection = () => wrapper.findAll('.n-tag').map((tag) => tag.text())
  // From another branch: only its hash is known here
  expect(selection()).toEqual(['name of other'])

  await wrapper.find('circle[data-hash=a]').trigger('click')
  await flushPromises()
  expect(router.currentRoute.value.query.commit).toEqual(['other', 'a'])
  expect(wrapper.find('text[data-hash=a].commit-rank').text()).toBe('2')
  expect(wrapper.text()).toContain('Compare 2 commits')

  router.back()
  await flushPromises()
  expect(selection()).toEqual(['name of other'])
  expect(wrapper.find('text[data-hash=a].commit-rank').text()).toBe('')
})
