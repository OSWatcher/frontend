import { stack } from 'd3'
import type { CensusQuery } from '@/graphql-types'
import type { Catalog, Entry, PropSpec } from './catalog'
import { formatProp, propTitle, type PropFormatter } from './format'
import { versionColor } from './matrix'
import { parseSelector } from './selector'

export type CensusColumn = CensusQuery['census'][number]

/** A layer of the bars, and a row of the table */
export interface Series {
  key: string
  /** Null for the items without one */
  value: string | null
  /** Several values together: they have no list of items */
  isOthers: boolean
  /** Null for no value, which is drawn as a gap */
  color: string | null
  /** One per column */
  counts: number[]
}

/** More colours could not be told apart */
const MAX_COLORS = 8
export const OTHERS_COLOR = '#9ca3af'

/** The most frequent value first, and what has none last. */
export function seriesOf(columns: CensusColumn[]): { drawn: Series[]; others: Series[] } {
  const byValue = new Map<string, number[]>()
  columns.forEach(({ values }, column) => {
    for (const { value, count } of values) {
      const counts = byValue.get(value) ?? columns.map(() => 0)
      byValue.set(value, counts)
      counts[column] = count
    }
  })
  const total = (counts: number[]) => counts.reduce((sum, count) => sum + count, 0)
  const all = [...byValue]
    .map(([value, counts], i) => ({ value, counts, i, total: total(counts) }))
    .sort((a, b) => b.total - a.total || a.value.localeCompare(b.value))
    .map(
      ({ value, counts }, rank): Series => ({
        key: `=${value}`,
        value,
        isOthers: false,
        color: rank < MAX_COLORS ? versionColor(rank) : OTHERS_COLOR,
        counts
      })
    )
  // One value alone does not need to be hidden behind a word
  const others = all.length > MAX_COLORS + 1 ? all.splice(MAX_COLORS) : []
  const drawn = [...all]
  if (others.length > 0) {
    drawn.push({
      key: 'others',
      value: null,
      isOthers: true,
      color: OTHERS_COLOR,
      counts: columns.map((_, i) => total(others.map(({ counts }) => counts[i])))
    })
  }
  const without = columns.map((column) => column.without)
  if (total(without) > 0) {
    drawn.push({ key: 'without', value: null, isOthers: false, color: null, counts: without })
  }
  return { drawn, others }
}

/** From the bottom to the top of the bar of each column, as counts or as parts of 1. */
export function layersOf(columns: CensusColumn[], series: Series[], shares: boolean) {
  const counts = new Map(series.map(({ key, counts }) => [key, counts]))
  const layers = stack<unknown, number, string>()
    .keys(counts.keys())
    .value((column, key) => {
      const count = counts.get(key)![column]
      return shares ? count / Math.max(1, columns[column].total) : count
    })(columns.map((_, i) => i))
  return columns.map((_, column) =>
    layers.flatMap((layer) => {
      const [from, to] = layer[column]
      return to > from ? [{ series: layer.key, from, to }] : []
    })
  )
}

export function formatShare(count: number, total: number): string {
  if (total === 0) return ''
  const percent = (100 * count) / total
  if (count > 0 && percent < 0.1) return '<0.1%'
  if (count < total && percent > 99.9) return '>99.9%'
  return `${percent.toFixed(1).replace(/\.0$/, '')}%`
}

/** An attribute of files has no title: its only property says what it is, or else its kind */
export function entryTitle(catalog: Catalog, { title, kinds }: Entry): string {
  const specs = catalog.propsOf(kinds)
  return title || (specs.length === 1 ? propTitle(specs[0].name) : kinds[0])
}

/** What an item has, for people. */
export function valueLabel(
  spec: PropSpec | undefined,
  value: string | null,
  custom?: PropFormatter
): string {
  if (!spec) return value === null ? 'Not there' : 'There'
  return value === null ? 'No value' : formatProp(spec, value, custom)
}

/** The place of an item: the path of its file, or its own name when it is about the whole system. */
export function placeOf(selector: string): { file: string | null; name: string } {
  const { source, names } = parseSelector(selector)
  return { file: source === '/' ? null : source, name: names.join('/') }
}
