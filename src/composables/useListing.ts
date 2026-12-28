import { computed, ref, shallowRef, watch } from 'vue'
import { MAX_PAGE, listRows, type Commits, type Row } from '@/resources/api'
import type { Catalog } from '@/resources/catalog'
import { parseSelector, relativeTo, resolveFrom } from '@/resources/selector'
import type { InspectorState } from './useInspectorRoute'

export const PAGE = 500
/** An opened item lists fewer: it can be browsed to for the rest */
const NESTED_PAGE = 100

interface Level {
  rows: Row[]
  next: string | null
  total: number | null
  loading: boolean
  error: string
}

export type ListItem = { key: string; depth: number } & (
  | { type: 'row'; row: Row; open: boolean }
  /** Above the items of one kind */
  | { type: 'group'; title: string }
  /** Below an opened item: it is loading, it failed, or it has more items than listed */
  | { type: 'note'; parent: Row; level: Level }
)

const EMPTY: Level = { rows: [], next: null, total: null, loading: true, error: '' }
const ROOT = ''

/** What the inspector lists: the content of `at`, and with `nested` of the items opened in it. */
export function useListing(
  catalog: Catalog,
  commits: () => Commits,
  state: () => InspectorState,
  nested: boolean
) {
  const levels = shallowRef(new Map<string, Level>())
  const question = () => {
    const { at, filter, status, ignoreCase } = state()
    return JSON.stringify([commits(), at, filter, status, ignoreCase])
  }
  const root = computed(() => levels.value.get(ROOT) ?? EMPTY)
  /** What the levels answer. The answers to an older question are dropped */
  const asked = ref('')

  function setLevel(key: string, level: Level) {
    levels.value = new Map(levels.value).set(key, level)
  }

  async function load(key: string, parent: string | Row, enough: (rows: Row[]) => boolean) {
    const now = asked.value
    const { filter, status, ignoreCase } = state()
    let level = { ...(levels.value.get(key) ?? EMPTY), loading: true, error: '' }
    setLevel(key, level)
    try {
      do {
        const { rows, next, total } = await listRows(catalog, commits(), parent, {
          // The first page comes fast, whatever is needed after it
          first: key ? NESTED_PAGE : level.rows.length ? Math.min(missing(level), MAX_PAGE) : PAGE,
          after: level.next,
          filter: key ? '' : filter,
          status,
          ignoreCase
        })
        if (now !== asked.value) return
        level = {
          ...level,
          rows: [...level.rows, ...rows],
          next,
          total: level.total ?? total,
          loading: next !== null && !enough([...level.rows, ...rows])
        }
        setLevel(key, level)
      } while (level.loading)
    } catch (err) {
      if (now !== asked.value) return
      setLevel(key, {
        ...level,
        loading: false,
        error: err instanceof Error ? err.message : String(err)
      })
    }
  }

  /** How many more items the URL asks for. All of them to find the selected one */
  function missing({ rows }: Level): number {
    const wanted = state().rows - rows.length
    return wanted > 0 ? wanted : MAX_PAGE
  }

  function isSelectionMissing(rows: Row[]): boolean {
    const { at, select, filter, ignoreCase } = state()
    const fold = (text: string) => (ignoreCase ? text.toLowerCase() : text)
    if (!select || select.includes('/')) return false
    // The one that is filtered out would never be found
    const name = parseSelector(resolveFrom(at, select)).names.at(-1) ?? ''
    if (!name.toLowerCase().includes(filter.toLowerCase())) return false
    return !rows.some(({ selector }) => fold(relativeTo(at, selector)) === fold(select))
  }

  const isEnough = (rows: Row[]) =>
    state().rows > 0 ? rows.length >= state().rows : !isSelectionMissing(rows)
  const loadRoot = () => load(ROOT, state().at, isEnough)

  watch(
    question,
    (next) => {
      asked.value = next
      levels.value = new Map()
      loadRoot()
    },
    { immediate: true }
  )

  watch(
    () => [state().rows, state().select],
    () => {
      const { loading, next, rows } = root.value
      if (!loading && next && !isEnough(rows)) loadRoot()
    }
  )

  const items = computed(() => {
    const { at, open } = state()
    const opened = new Set(open)
    const list: ListItem[] = []
    const rank = ({ kind }: Row) => catalog.groupOf(kind)?.rank ?? -1
    const add = (rows: Row[], depth: number, parent = ROOT) => {
      const isGrouped = rows.some((row) => rank(row) >= 0)
      let group: string | undefined
      for (const row of isGrouped ? [...rows].sort((a, b) => rank(a) - rank(b)) : rows) {
        const title = catalog.groupOf(row.kind)?.title
        if (title && title !== group) {
          list.push({ type: 'group', key: `${parent} group ${title}`, depth, title })
        }
        group = title
        const isOpen = opened.has(relativeTo(at, row.selector)) && row.hasChildren
        list.push({ type: 'row', key: row.key, depth, row, open: isOpen })
        if (!nested || !isOpen) continue
        const level = levels.value.get(row.key) ?? EMPTY
        add(level.rows, depth + 1, row.key)
        if (level.loading || level.error || level.next || level.rows.length === 0) {
          list.push({ type: 'note', key: `${row.key} note`, depth: depth + 1, parent: row, level })
        }
      }
    }
    add(root.value.rows, 0)
    return list
  })
  const openRows = computed(() =>
    items.value.flatMap((item) => (item.type === 'row' && item.open ? [item.row] : []))
  )

  if (nested) {
    watch(
      openRows,
      (rows) =>
        rows.forEach((row) => {
          if (!levels.value.has(row.key)) load(row.key, row, () => true)
        }),
      { immediate: true }
    )
  }

  return {
    items,
    root,
    openRows,
    retry: (row?: Row) => (row ? load(row.key, row, () => true) : loadRoot())
  }
}
