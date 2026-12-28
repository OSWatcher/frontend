import { interpolateYlGnBu, stack } from 'd3'
import type { CensusQuery } from '@/graphql-types'
import type { Catalog, Entry, PropSpec } from './catalog'
import { formatProp, propTitle, type PropFormatter } from './format'
import { versionColor } from './matrix'
import { parseSelector } from './selector'

export type CensusColumn = CensusQuery['census'][number]

/** A layer of the bars, and a row of the table */
export interface Series {
  key: string
  /** Null for the items without one, and for several values together */
  value: string | null
  /** The values that are together: they have no list of items. Empty for one value */
  members: Series[]
  /** The members are neighbours: they are a range of numbers */
  isRange: boolean
  /** Null for no value, which is drawn as a gap */
  color: string | null
  /** One per column */
  counts: number[]
}

/** More colours could not be told apart */
const MAX_COLORS = 8
const OTHERS_COLOR = '#9ca3af'

const total = (counts: number[]) => counts.reduce((sum, count) => sum + count, 0)

function together(members: Series[], color: string, isRange: boolean): Series {
  const counts = members[0].counts.map((_, i) => total(members.map(({ counts }) => counts[i])))
  const key = `${members[0].key} and more`
  const colored = members.map((series) => ({ ...series, color }))
  return { key, value: null, members: colored, isRange, color, counts }
}

/** Numbers have an order: from the lowest to the highest, in ranges when there are many. */
function numberSeries(values: Series[]): Series[] {
  if (values.every(({ value }) => value === '0' || value === '1')) {
    // Most likely a flag: whatever the counts are, it has the same colours in every chart
    return ['1', '0'].flatMap((flag, i) =>
      values
        .filter(({ value }) => value === flag)
        .map((series) => ({ ...series, color: versionColor(i) }))
    )
  }
  const sorted = [...values].sort((a, b) => Number(a.value) - Number(b.value))
  const many = sorted.length > MAX_COLORS
  const lowest = Number(sorted[0]?.value)
  const highest = Number(sorted.at(-1)?.value)
  // The sizes of one file: ranges of the same width show the one that stands out. Those of a whole
  // system go from bytes to megabytes: there, about as many items in each range
  const isNarrow = lowest > 0 && highest < 10 * lowest
  const all = total(sorted.map(({ counts }) => total(counts)))
  const groups = new Map<number, Series[]>()
  let before = 0
  sorted.forEach((series, i) => {
    const part = isNarrow ? (Number(series.value) - lowest) / (highest - lowest) : before / all
    const group = many ? Math.min(MAX_COLORS - 1, Math.floor(MAX_COLORS * part)) : i
    groups.set(group, [...(groups.get(group) ?? []), series])
    before += total(series.counts)
  })
  const steps = many ? MAX_COLORS - 1 : Math.max(1, sorted.length - 1)
  return [...groups].map(([group, members]) => {
    const color = interpolateYlGnBu(0.1 + (0.75 * group) / steps)
    return members.length === 1 ? { ...members[0], color } : together(members, color, true)
  })
}

/** The most frequent value first, and what has none last. */
export function seriesOf(columns: CensusColumn[], isNumber = false): Series[] {
  const byValue = new Map<string, number[]>()
  columns.forEach(({ values }, column) => {
    for (const { value, count } of values) {
      const counts = byValue.get(value) ?? columns.map(() => 0)
      byValue.set(value, counts)
      counts[column] = count
    }
  })
  const single = { members: [], isRange: false }
  const values = [...byValue].map(
    ([value, counts]): Series => ({
      ...single,
      key: `=${value}`,
      value,
      color: OTHERS_COLOR,
      counts
    })
  )
  let series: Series[]
  if (isNumber) {
    series = numberSeries(values)
  } else {
    series = values
      .sort((a, b) => total(b.counts) - total(a.counts) || a.value!.localeCompare(b.value!))
      .map((one, rank) => (rank < MAX_COLORS ? { ...one, color: versionColor(rank) } : one))
    // One value alone does not need to be hidden behind a word
    if (series.length > MAX_COLORS + 1) {
      series.push(together(series.splice(MAX_COLORS), OTHERS_COLOR, false))
    }
  }
  const without = columns.map((column) => column.without)
  if (total(without) > 0) {
    series.push({ ...single, key: 'without', value: null, color: null, counts: without })
  }
  return series
}

/** As if the items without a value were not there: a share is then of the ones it applies to. */
export const withValue = (columns: CensusColumn[]): CensusColumn[] =>
  columns.map((column) => ({ ...column, total: column.total - column.without, without: 0 }))

/** The numbers of a commit that was not fully analyzed are too low: without them, nobody compares them. */
export const analyzedOnly = (columns: CensusColumn[]): CensusColumn[] =>
  columns.map((column) =>
    column.analyzed ? column : { ...column, total: 0, without: 0, values: [] }
  )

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
