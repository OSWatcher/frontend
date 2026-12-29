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

const prop = (name: string, type: string, format?: string, refs: PropRef[] = []) => ({
  name,
  type,
  format,
  refs
})
type PropRef = ManifestsQuery['manifests'][number]['kinds'][number]['props'][number]['refs'][number]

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
      { name: 'Toy', props: [prop('unit_price', 'int', 'hex')] },
      { name: 'Mark', props: [prop('address', 'string', 'hex')] },
      { name: 'Mime', props: [prop('mime', 'string')] }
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
    kinds: [{ name: 'Seal', props: [prop('mode', 'string')] }],
    edges: [edge('Dir', 'SEALS', 'Seal', 'table', 'Seals')]
  },
  {
    name: 'recalls',
    kinds: [
      {
        name: 'Plate',
        props: [
          prop('number', 'string', undefined, [
            { kind: 'Recall', prop: 'number', title: 'Recalled' }
          ])
        ]
      },
      { name: 'Recall', props: [prop('number', 'string')] }
    ],
    edges: [
      edge('File', 'PLATES', 'Plate', 'tree', 'Plates'),
      edge('File', 'RECALLS', 'Recall', 'table', 'Recalls')
    ]
  },
  {
    name: 'cars',
    kinds: [
      { name: 'Car', props: [prop('is_sold', 'int', 'flag')] },
      {
        name: 'CarSeat',
        props: [prop('maker', 'string', 'path'), prop('belt', 'string', 'sibling')]
      },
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

/** What refers to a node: something of v2, that v3 does not have any more when it is over */
export const recall = (names: string[], current: boolean) => ({
  names,
  prop: 'number',
  value: 'X-1',
  title: 'Recalled',
  tone: null as string | null,
  targetKind: 'Recall',
  current,
  branch: 'recalls',
  first: {
    selector: '/list::RECALLS/X-1',
    commit: { hash: 'r1', name: 'recalls-1', date: '2021-03-04T00:00:00Z' }
  },
  last: { commit: { name: 'recalls-2', date: '2022-05-06T00:00:00Z' } }
})

type Answer = (variables: any) => unknown

const defaults: Record<string, Answer> = {
  Manifests: () => ({ manifests: MANIFESTS }),
  FetchCommit: ({ hash }) => ({ commits: [{ hash, name: `name of ${hash}` }] }),
  EntryPoints: () => ({ entryPoints: [] }),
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
