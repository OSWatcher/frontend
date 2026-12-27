import { computed } from 'vue'
import { useRoute, useRouter, type LocationQuery, type RouteLocationRaw } from 'vue-router'
import { CommitHistoryDirection, MatrixSet, type MatrixQueryVariables } from '@/graphql-types'
import type { Sort } from '@/resources/matrix'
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
}

const SORTS: Sort[] = ['churn', 'first']

const readSpan = (query: LocationQuery): SpanState => ({
  branch: text(query.branch),
  commits: texts(query.commit),
  ignoreCase: !!text(query.nocase),
  at: text(query.at) || '/',
  kind: text(query.kind),
  filter: text(query.filter),
  set: Object.values(MatrixSet).find((set) => set === text(query.set)) ?? null,
  sort: SORTS.find((sort) => sort === text(query.sort)) ?? 'name'
})

const writeSpan = (state: Partial<SpanState>) => ({
  branch: state.branch || undefined,
  commit: state.commits?.length ? state.commits : undefined,
  nocase: state.ignoreCase ? '1' : undefined,
  at: state.at && state.at !== '/' ? state.at : undefined,
  kind: state.kind || undefined,
  filter: state.filter || undefined,
  set: state.set ?? undefined,
  sort: state.sort && state.sort !== 'name' ? state.sort : undefined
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
