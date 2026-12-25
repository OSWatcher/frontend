import { it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import FilesystemInspector from '@/components/FilesystemInspector.vue'

type Operation = {
  query: { definitions: { name: { value: string } }[] }
  variables: { path: string }
}

const { query } = vi.hoisted(() => ({ query: vi.fn() }))
vi.mock('@/graphql-client', () => ({ default: { query } }))

query.mockImplementation(async ({ query, variables }: Operation) => {
  switch (query.definitions[0].name.value) {
    case 'GetFsRoot':
      return {
        data: { commits: [{ filesystemConnection: { edges: [{ node: { hash: 'root' } }] } }] }
      }
    case 'TraversePath':
      return { data: { traversePath: variables.path } }
    default:
      return { data: { trees: [{}] } }
  }
})

it('opens a directory whose name contains a dot from the breadcrumb', async () => {
  const wrapper = mount(FilesystemInspector, {
    props: {
      mode: 'single',
      commit: { hash: 'c', name: 'c' },
      targetDirectory: '/Windows/Microsoft.NET/Framework'
    }
  })
  await flushPromises()

  const crumbs = () => wrapper.findAll('.n-breadcrumb-item__link')
  await crumbs()
    .find((crumb) => crumb.text() === 'Microsoft.NET')!
    .trigger('click')
  await flushPromises()

  expect(crumbs().map((crumb) => crumb.text())).toEqual(['Home', 'Windows', 'Microsoft.NET'])
})
