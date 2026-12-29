import { computed } from 'vue'
import { useRoute, useRouter, type LocationQuery, type RouteLocationRaw } from 'vue-router'
import { CommitHistoryDirection, MatrixSet, type MatrixQueryVariables } from '@/graphql-types'
import type { Sort } from '@/resources/matrix'
import { collection, parseSelector } from '@/resources/selector'
import { inspectorPath, text, texts, writeState, type InspectorState } from './useInspectorRoute'

/** The commits a view is about: a whole branch, or the given ones. */
export interface Span {
  /** Name of a branch, or hash of its last commit */
  branch: string
  /** Instead of the branch when there are some */
  commits: string[]
  ignoreCase: boolean
}

/** What the views over many commits show. As in the inspector, only the URL holds it. */
export interface SpanState extends Span {
  /** The container of the heatmap, the item of the timeline */
  at: string
  kind: string
  filter: string
  set: MatrixSet | null
  sort: Sort
  /** Census: other directories, where the same thing is counted as in the one of `at` */
  also: string[]
  /** Census: without what is further down than these directories */
  direct: boolean
  /** Census: only the items that have all these values */
  where: Filter[]
  /** Census: the names below an item, separated by `/` as in a selector */
  below: string
  /** Census: the property whose values are counted. Empty to count what is there */
  prop: string
  shares: boolean
  /** Census: list every value */
  all: boolean
  /** Census: leave out the items without a value */
  known: boolean
  /** Census: the commit and the value whose items are listed */
  cell: Cell | null
  /** Census: the commits whose items are compared */
  base: string
  target: string
  /** Census: only the items that went from one value to another */
  change: Transition | null
  /** How many items were listed, when more than a page */
  rows: number
}

/** Null is for the items without a value */
export interface Filter {
  prop: string
  value: string | null
}
export interface Cell {
  commit: string
  value: string | null
}
export interface Transition {
  from: string | null
  to: string | null
}

const SORTS: Sort[] = ['churn', 'first']

/** A value can be empty, which is not the same as none */
const optional = (value: LocationQuery[string] | undefined) =>
  typeof value === 'string' ? value : null

/** `prop:value`, or only the property for the items without a value. Its name has no `:` */
function readFilter(text: string): Filter {
  const cut = text.indexOf(':')
  return cut < 0
    ? { prop: text, value: null }
    : { prop: text.slice(0, cut), value: text.slice(cut + 1) }
}
const writeFilter = ({ prop, value }: Filter) => (value === null ? prop : `${prop}:${value}`)

const readSpan = (query: LocationQuery): SpanState => ({
  branch: text(query.branch),
  commits: texts(query.commit),
  ignoreCase: !!text(query.nocase),
  at: text(query.at) || '/',
  kind: text(query.kind),
  filter: text(query.filter),
  set: Object.values(MatrixSet).find((set) => set === text(query.set)) ?? null,
  sort: SORTS.find((sort) => sort === text(query.sort)) ?? 'name',
  also: texts(query.also),
  direct: !!text(query.direct),
  where: texts(query.where).map(readFilter),
  below: text(query.below),
  prop: text(query.prop),
  shares: text(query.as) === 'shares',
  all: !!text(query.all),
  known: !!text(query.known),
  cell: text(query.in) ? { commit: text(query.in), value: optional(query.value) } : null,
  base: text(query.base),
  target: text(query.target),
  change:
    'was' in query || 'now' in query
      ? { from: optional(query.was), to: optional(query.now) }
      : null,
  rows: Number(text(query.rows)) || 0
})

const writeSpan = (state: Partial<SpanState>) => ({
  branch: state.branch || undefined,
  commit: state.commits?.length ? state.commits : undefined,
  nocase: state.ignoreCase ? '1' : undefined,
  at: state.at && state.at !== '/' ? state.at : undefined,
  kind: state.kind || undefined,
  filter: state.filter || undefined,
  set: state.set ?? undefined,
  sort: state.sort && state.sort !== 'name' ? state.sort : undefined,
  also: state.also?.length ? state.also : undefined,
  direct: state.direct ? '1' : undefined,
  where: state.where?.length ? state.where.map(writeFilter) : undefined,
  below: state.below || undefined,
  prop: state.prop || undefined,
  as: state.shares ? 'shares' : undefined,
  all: state.all ? '1' : undefined,
  known: state.known ? '1' : undefined,
  in: state.cell?.commit,
  value: state.cell?.value ?? undefined,
  base: state.base || undefined,
  target: state.target || undefined,
  was: state.change?.from ?? undefined,
  now: state.change?.to ?? undefined,
  rows: state.rows || undefined
})

const pick = ({ branch, commits, ignoreCase }: Partial<Span>): Partial<Span> => ({
  branch,
  commits,
  ignoreCase
})

/** The children of `at` in many commits. */
export const matrixLink = (
  span: Partial<Span>,
  at: string,
  more: Partial<SpanState> = {}
): RouteLocationRaw => ({
  path: span.commits?.length ? '/compare' : '/heatmap',
  query: writeSpan({ ...pick(span), at, ...more })
})

/** How many items have each value. Of what is attached below `at`, when it is in a file. */
export const censusLink = (span: Partial<Span>, at: string): RouteLocationRaw => {
  const { rel } = parseSelector(at)
  return {
    path: '/census',
    query: writeSpan({ ...pick(span), at: rel ? collection('/', rel) : at })
  }
}

/** The life of one item. */
export const timelineLink = (span: Partial<Span>, at: string, kind = ''): RouteLocationRaw => ({
  path: '/timeline',
  query: writeSpan({ ...pick(span), at, kind })
})

/** Everywhere the same content is. `at` is where it was seen. */
export const provenanceLink = (
  { kind, hash }: { kind: string; hash: string },
  at: string,
  branch = ''
): RouteLocationRaw => ({
  path: '/provenance',
  query: { ...writeSpan({ branch, at, kind }), hash }
})

/** Every node of a kind, with when each branch has it. Or only the ones with some words. */
export const lifespansLink = (kind: string, filter = ''): RouteLocationRaw => ({
  path: '/provenance',
  query: { kind, filter: filter || undefined }
})

export const inspectLink = (
  commit: string,
  state: Partial<InspectorState>,
  base: string | null = null
): RouteLocationRaw => ({ path: inspectorPath({ base, target: commit }), query: writeState(state) })

/** The columns of a matrix query. */
export const columnsOf = ({
  branch,
  commits
}: Span): Pick<MatrixQueryVariables, 'commits' | 'range'> =>
  commits.length > 0
    ? { commits }
    : { range: { startRef: branch, direction: CommitHistoryDirection.Backward } }

export function useSpanRoute() {
  const route = useRoute()
  const router = useRouter()
  const state = computed(() => readSpan(route.query))

  /** `replace` is for what the back button should not undo step by step, like typing. */
  const change = (patch: Partial<SpanState>, { replace = false } = {}) =>
    router[replace ? 'replace' : 'push']({ query: writeSpan({ ...state.value, ...patch }) })

  return { state, change }
}
