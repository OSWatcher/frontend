import { computed } from 'vue'
import { useRoute, useRouter, type LocationQuery, type LocationQueryRaw } from 'vue-router'
import { ChangeStatus } from '@/graphql-types'
import type { Commits } from '@/resources/api'
import { parseSelector, resolveFrom } from '@/resources/selector'

/** Everything the inspector shows. The URL holds it, and nothing else does. */
export interface InspectorState {
  branch: string
  /** Selector of the container whose content is listed. It says which tab is open */
  at: string
  /** Items opened in the list, from `at` */
  open: string[]
  /** The selected item, from `at` */
  select: string
  /** Its kind: a name can lead to two items */
  kind: string
  filter: string
  /** Changes to list when comparing. All of them when empty */
  status: ChangeStatus[]
  /** When comparing: what the file of `at` is called in the first commit, if it has another name there */
  old: string
  /** How many items were listed, when more than a page */
  rows: number
  /** Do the names of the URL match others that differ by case? */
  ignoreCase: boolean
}

/** The state of a place where nothing has been done yet */
const FRESH = { open: [], select: '', kind: '', filter: '', rows: 0 }

export const texts = (value: LocationQuery[string]) =>
  [value].flat().filter((text): text is string => !!text)
export const text = (value: LocationQuery[string]) => texts(value)[0] ?? ''

export const readState = (query: LocationQuery): InspectorState => ({
  branch: text(query.branch),
  at: text(query.at) || '/',
  open: texts(query.open),
  select: text(query.select),
  kind: text(query.kind),
  filter: text(query.filter),
  status: Object.values(ChangeStatus).filter((status) => texts(query.status).includes(status)),
  old: text(query.old),
  rows: Number(text(query.rows)) || 0,
  ignoreCase: !!text(query.nocase)
})

/** Only what differs from the default is written. */
export const writeState = (state: Partial<InspectorState>): LocationQueryRaw => ({
  branch: state.branch || undefined,
  at: state.at && state.at !== '/' ? state.at : undefined,
  open: state.open?.length ? state.open : undefined,
  select: state.select || undefined,
  kind: state.kind || undefined,
  filter: state.filter || undefined,
  status: state.status?.length ? state.status : undefined,
  old: state.old || undefined,
  rows: state.rows || undefined,
  nocase: state.ignoreCase ? '1' : undefined
})

export const inspectorPath = ({ base, target }: Commits) =>
  base ? `/inspect/${base}/vs/${target}` : `/inspect/${target}`

export function useInspectorRoute() {
  const route = useRoute()
  const router = useRouter()
  const state = computed(() => readState(route.query))
  const commits = computed<Commits>(() => ({
    base: (route.params.baseHash as string) || null,
    target: (route.params.diffeeHash ?? route.params.commitHash) as string,
    old: state.value.old || undefined
  }))
  const selected = computed(() =>
    state.value.select ? resolveFrom(state.value.at, state.value.select) : null
  )

  /** `replace` is for what the back button should not undo step by step, like typing. */
  function change(patch: Partial<InspectorState>, { replace = false } = {}) {
    return router[replace ? 'replace' : 'push']({
      query: writeState({ ...state.value, ...patch })
    })
  }

  /** The name that the file had is about this file only */
  const browse = (at: string) => {
    const isSameFile = parseSelector(at).source === parseSelector(state.value.at).source
    return change({ ...FRESH, at, old: isSameFile ? state.value.old : '' })
  }

  return { state, commits, selected, change, browse }
}
