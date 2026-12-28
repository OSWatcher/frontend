import { vi } from 'vitest'
import type { DocumentNode, OperationDefinitionNode } from 'graphql'
import type { ManifestsQuery } from '@/graphql-types'

/**
 * An API with resources that no code knows. Mock the client with `query` and answer each operation
 * by its name:
 *
 *   vi.mock('@/graphql-client', async () => ({ default: { query: (await import('@/tests/toyApi')).query } }))
 */
const edge = (from: string, rel: string, to: string, display?: string, title?: string) => ({
  from,
  rel,
  to,
  entryPoint: !!title || rel === 'TYPE',
  display,
  title
})

export const MANIFESTS: ManifestsQuery['manifests'] = [
  {
    name: 'files',
    kinds: [
      { name: 'Dir', props: [] },
      { name: 'File', props: [] }
    ],
    edges: [
      edge('Commit', 'CONTENT', 'Dir', 'tree', 'Filesystem'),
      edge('Dir', 'IN_DIR', 'Dir'),
      edge('Dir', 'IN_DIR', 'File')
    ]
  },
  {
    name: 'toys',
    kinds: [
      { name: 'Box', props: [] },
      { name: 'Toy', props: [{ name: 'unit_price', type: 'int', format: 'hex' }] },
      { name: 'Mark', props: [{ name: 'address', type: 'string', format: 'hex' }] },
      { name: 'Mime', props: [{ name: 'mime', type: 'string' }] }
    ],
    edges: [
      edge('File', 'BOXES', 'Box', 'tree', 'Registry'),
      edge('File', 'MARKS', 'Mark', 'table', 'Symbols'),
      edge('File', 'LAYOUTS', 'Box', 'struct', 'Structs'),
      edge('File', 'TYPE', 'Mime'),
      edge('Box', 'IN_BOX', 'Box'),
      edge('Box', 'IN_BOX', 'Toy')
    ]
  },
  {
    name: 'seals',
    kinds: [{ name: 'Seal', props: [{ name: 'mode', type: 'string' }] }],
    edges: [edge('Dir', 'SEALS', 'Seal', 'table', 'Seals')]
  },
  {
    name: 'cars',
    kinds: [
      { name: 'Car', props: [{ name: 'is_sold', type: 'int', format: 'flag' }] },
      { name: 'CarSeat', props: [] },
      { name: 'CarFrontDoor', props: [] }
    ],
    edges: [
      edge('File', 'CARS', 'Car', 'tree', 'Cars'),
      edge('Car', 'IN_CAR', 'CarSeat'),
      edge('Car', 'ON_CAR', 'CarFrontDoor')
    ]
  }
]

export const node = (kind: string, hash: string, props = {}, hasChildren = false) => ({
  kind,
  hash,
  props,
  hasChildren,
  entryPoints: []
})

type Answer = (variables: any) => unknown

const defaults: Record<string, Answer> = {
  Manifests: () => ({ manifests: MANIFESTS }),
  FetchCommit: ({ hash }) => ({ commits: [{ hash, name: `name of ${hash}` }] }),
  Resources: () => ({ resources: { next: null, items: [] } }),
  Children: () => ({ children: { next: null, totalCount: 0, items: [] } })
}
export const answers: Record<string, Answer> = { ...defaults }

/** Forgets the answers of the previous test. */
export function resetApi(some: Record<string, Answer> = {}) {
  Object.keys(answers).forEach((name) => delete answers[name])
  Object.assign(answers, defaults, some)
  query.mockClear()
}

export const query = vi.fn(
  async ({ query, variables }: { query: DocumentNode; variables?: unknown }) => {
    const { name } = query.definitions.find(
      (definition): definition is OperationDefinitionNode =>
        definition.kind === 'OperationDefinition'
    )!
    return { data: await answers[name!.value](variables) }
  }
)
