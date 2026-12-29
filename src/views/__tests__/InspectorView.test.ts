import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { answers, node, recall, resetApi } from '@/tests/toyApi'
import InspectorView from '../InspectorView.vue'

vi.mock('@/graphql-client', async () => ({
  default: { query: (await import('@/tests/toyApi')).query }
}))
vi.mock('@/renderers/struct/StructRenderer.vue', () => ({ default: { template: '<i />' } }))

const root = { name: 'top', node: { hasChildren: true } }
const boxes = {
  resources: { next: null, items: [{ path: '/box', hash: 'h', rel: 'BOXES', root }] }
}
const hasBoxes = { entryPoints: ['BOXES'] }

beforeEach(() => {
  setActivePinia(createPinia())
  resetApi()
})

async function open(path: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<i />' } },
      { path: '/inspect/:commitHash', component: InspectorView },
      { path: '/inspect/:baseHash/vs/:diffeeHash', component: InspectorView }
    ]
  })
  await router.push(path)
  const wrapper = mount(InspectorView, { global: { plugins: [router] } })
  await flushPromises()
  const tabs = () => wrapper.findAll('.n-tabs-tab').map((tab) => tab.text())
  return { router, wrapper, tabs }
}

describe('InspectorView', () => {
  it('has a tab for what the commit contains, and starts it at its root', async () => {
    answers.EntryPoints = () => hasBoxes
    answers.Resources = vi.fn(() => boxes)
    answers.Children = ({ of }) => ({
      children: {
        next: null,
        items:
          of.selector === '/box::BOXES/top'
            ? [{ name: 'car', node: node('Toy', 'car', { unit_price: 255 }) }]
            : []
      }
    })
    const { router, wrapper, tabs } = await open('/inspect/a?branch=b')
    expect(tabs()).toEqual(['Filesystem', 'Registry'])
    expect(answers.Resources).not.toHaveBeenCalled()

    await wrapper.findAll('.n-tabs-tab')[1].trigger('click')
    await flushPromises()
    expect(answers.Resources).toHaveBeenCalledWith(
      expect.objectContaining({ rel: 'BOXES', first: 1 })
    )
    expect(router.currentRoute.value.query).toEqual({ branch: 'b', at: '/box::BOXES/top' })
    expect(wrapper.text()).toContain('Unit price')
  })

  it('shows the difference of the same resource', async () => {
    answers.Resources = () => boxes
    answers.Diff = () => ({ diff: { next: null, totalCount: 0, items: [] } })
    const { wrapper } = await open('/inspect/a/vs/b?at=/box::BOXES/top')
    expect(wrapper.text()).toContain('name of a')
    expect(wrapper.text()).toContain('name of b')
    expect(wrapper.text()).toContain('No difference')
  })

  it('has a column for the properties that say more than the name', async () => {
    answers.Resources = () => boxes
    const items = (props: object) => () => ({
      children: { next: null, items: [{ name: 'car', node: node('Seal', 'h', props) }] }
    })
    answers.Children = items({ mode: 'car' })
    const same = await open('/inspect/a?at=/::SEALS')
    expect(same.wrapper.find('thead').text()).not.toContain('Mode')
    answers.Children = items({ mode: '4755' })
    const other = await open('/inspect/a?at=/::SEALS')
    expect(other.wrapper.find('thead').text()).toContain('Mode')
  })

  it('ignores the resources and the name of a commit already left', async () => {
    const late: (() => void)[] = []
    const slow = (commit: string, answer: unknown) =>
      commit === 'slow'
        ? new Promise((resolve) => late.push(() => resolve(answer)))
        : { entryPoints: [] }
    answers.EntryPoints = ({ commit }) => slow(commit, hasBoxes)
    const { router, tabs } = await open('/inspect/slow')
    await router.push('/inspect/fast')
    await flushPromises()
    late.forEach((answer) => answer())
    await flushPromises()
    expect(tabs()).toEqual(['Filesystem'])
  })

  it('offers to try again when the resources cannot be listed', async () => {
    answers.EntryPoints = () => Promise.reject(new Error('down'))
    const { wrapper, tabs } = await open('/inspect/a')
    expect(wrapper.text()).toContain('could not be listed')
    answers.EntryPoints = () => hasBoxes
    await wrapper.find('.sources-status button').trigger('click')
    await flushPromises()
    expect(tabs()).toEqual(['Filesystem', 'Registry'])
  })

  it('shows the attributes of a file in its details, not as a tab', async () => {
    // Like the API, which only lists what can be browsed in `entryPoints`
    answers.Resolve = () => ({ resolve: [{ state: 'FOUND', node: node('File', 'h') }] })
    answers.Children = ({ rel }) => ({
      children: {
        next: null,
        items: rel === 'TYPE' ? [{ name: 'mime', node: node('Mime', 'm', { mime: 'text/x' }) }] : []
      }
    })
    const { wrapper, tabs } = await open('/inspect/a?select=notes')
    expect(wrapper.find('.details dl').text()).toMatch(/Mime\s*text\/x/)
    expect(tabs()).toEqual(['Filesystem'])
  })
  it('shows since when something refers to the item, and to what is below it', async () => {
    answers.Resolve = () => ({
      resolve: [{ state: 'FOUND', node: node('Plate', 'h', { number: 'X-1' }) }]
    })
    answers.References = ({ of }) => ({
      references: of.hash === 'h' ? [recall([], true), recall(['copy'], false)] : null
    })
    const { wrapper } = await open('/inspect/a?at=/car::PLATES&select=plate')
    const details = wrapper.find('.details')
    expect(details.text()).toMatch(/NumberX-1\s*Recalled since 2021-03-04\s*\(recalls-1\)/)
    expect(details.text()).toMatch(
      /Below it\s*copy:\s*Recalled since 2021-03-04\s*to 2022-05-06, no longer/
    )
    const links = details.findAll('a').map((a) => decodeURIComponent(a.attributes('href')!))
    expect(links).toContain('/timeline?branch=recalls&at=/list::RECALLS/X-1&kind=Recall')
  })

  it('compares a file with the one that had another name', async () => {
    answers.Resources = () => boxes
    answers.Diff = vi.fn(() => ({ diff: { next: null, totalCount: 0, items: [] } }))
    answers.Resolve = vi.fn(() => ({ resolve: [{ state: 'ABSENT' }, { state: 'ABSENT' }] }))
    const { router, wrapper } = await open(
      '/inspect/a/vs/b?at=/box-2::BOXES/top&old=/box-1&select=car'
    )
    expect(answers.Diff).toHaveBeenCalledWith(
      expect.objectContaining({
        base: expect.objectContaining({ commit: 'a', selector: '/box-1::BOXES/top' }),
        target: expect.objectContaining({ commit: 'b', selector: '/box-2::BOXES/top' })
      })
    )
    expect(answers.Resolve).toHaveBeenCalledWith(
      expect.objectContaining({
        targets: [
          expect.objectContaining({ commit: 'a', selector: '/box-1::BOXES/top/car' }),
          expect.objectContaining({ commit: 'b', selector: '/box-2::BOXES/top/car' })
        ]
      })
    )
    await wrapper.find('[aria-label="Stop comparing"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.fullPath).toBe('/inspect/a?at=/box-1::BOXES/top&select=car')
  })

  it('links a value that names a file, or the item next to it', async () => {
    const seat = node('CarSeat', 'h', { maker: '/etc/a b.conf', belt: 'red/belt' })
    answers.Resolve = () => ({ resolve: [{ state: 'FOUND', node: seat }] })
    const { wrapper } = await open('/inspect/a?at=/f::CARS/car&select=seat')
    const links = wrapper
      .find('.details')
      .findAll('a')
      .map((a) => decodeURIComponent(a.attributes('href')!))
    expect(links).toEqual(
      expect.arrayContaining([
        '/inspect/a?at=/etc&select=a+b.conf&nocase=1',
        '/inspect/a?at=/f::CARS/car&select=red%2Fbelt',
        '/provenance?kind=CarSeat&filter=seat'
      ])
    )
  })

  it('tells what the container on screen is', async () => {
    answers.Resolve = vi.fn(() => ({
      resolve: [{ state: 'FOUND', node: node('Car', 'h', { is_sold: 1 }, true) }]
    }))
    const { wrapper } = await open('/inspect/a?at=/f::CARS/car')
    expect(wrapper.find('.details dl').text()).toMatch(/Is sold\s*yes/)
    expect(wrapper.find('[aria-label="Close the details"]').exists()).toBe(false)
    // Nothing to say about a container without values
    expect((await open('/inspect/a?at=/box::BOXES/top')).wrapper.find('.details').exists()).toBe(
      false
    )
  })

  it('does not ask what refers to an item that nothing can refer to', async () => {
    answers.Resolve = () => ({ resolve: [{ state: 'FOUND', node: node('File', 'h') }] })
    answers.References = () => Promise.reject(new Error('asked'))
    const { wrapper } = await open('/inspect/a?select=notes')
    expect(wrapper.find('.details dl').text()).toContain('File')
  })
})
