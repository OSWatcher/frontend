import { schemeSet3 } from 'd3'
import {
  ChangeStatus,
  ResolutionState,
  type MatrixQuery,
  type ReferenceFieldsFragment,
  type VersionFieldsFragment
} from '@/graphql-types'
import type { Catalog } from './catalog'
import { formatProp, propTitle, shortHash, type PropFormatter } from './format'

type Matrix = MatrixQuery['matrix']
export type Column = Matrix['commits'][number]

export interface Version {
  kind: string
  hash: string
  props: Record<string, unknown>
  /** What refers to it, when it was asked for */
  references?: ReferenceFieldsFragment[]
  /** What is there next to it: older versions of the same item, or other nodes of the same name */
  others?: VersionFieldsFragment[]
}

/** In a cell: nothing is there, or nobody looked */
export const ABSENT = -1
export const UNKNOWN = -2

/** A row of the matrix. A cell is the index of its version: thousands of rows share few hashes. */
export interface Line {
  name: string
  selector: string
  /** In the order of their first column */
  versions: Version[]
  cells: number[]
  /** In each column, where the item is when it is not at `selector` */
  places: (string | null)[]
  distinctHashes: number
}

type Node = Pick<Version, 'kind' | 'hash' | 'others'>
const isSame = (a: Node, b: Node): boolean =>
  a.hash === b.hash &&
  a.kind === b.kind &&
  (a.others?.length ?? 0) === (b.others?.length ?? 0) &&
  (a.others ?? []).every((other, i) => isSame(other, b.others![i]))

export function toLine({ name, selector, distinctHashes, cells }: Matrix['rows'][number]): Line {
  const versions: Version[] = []
  return {
    name,
    selector,
    versions,
    distinctHashes,
    places: cells.map(({ selector }) => selector ?? null),
    cells: cells.map(({ state, kind, hash, props, references, others }) => {
      if (state === ResolutionState.NotExtracted) return UNKNOWN
      if (state === ResolutionState.Absent) return ABSENT
      const node = { kind: kind!, hash: hash!, others }
      const known = versions.findIndex((version) => isSame(version, node))
      return known >= 0
        ? known
        : versions.push({ ...node, props: props ?? {}, references: references ?? [] }) - 1
    })
  }
}

export interface Run {
  start: number
  length: number
  cell: number
}

/** The cells, with neighbours that are the same put together. */
export function runsOf(cells: number[]): Run[] {
  const runs: Run[] = []
  cells.forEach((cell, start) => {
    const last = runs.at(-1)
    if (last?.cell === cell) last.length++
    else runs.push({ start, length: 1, cell })
  })
  return runs
}

export type Sort = 'name' | 'churn' | 'first'

export function sortLines(lines: Line[], sort: Sort): Line[] {
  if (sort === 'name') return lines
  const rank = ({ cells, distinctHashes }: Line) =>
    sort === 'churn' ? -distinctHashes : cells.findIndex((cell) => cell >= 0)
  return lines
    .map((line) => ({ line, rank: rank(line) }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ line }) => line)
}

// Without its grey, which would look like nothing
const COLORS = schemeSet3.filter((color) => color !== '#d9d9d9')
/** Colours are for one row: versions of the same rank have nothing in common in two rows. */
export const versionColor = (version: number) => COLORS[version % COLORS.length]

/** A text cut before this many characters may look like the one next to it */
const READABLE = 12
/** The values of more properties, without their names, would not be understood */
const MAX_TELLING = 3

/**
 * What tells a version from the others of its row: its properties if they do, else its rank.
 *
 * @param room How many characters can be seen
 */
export function versionLabel(
  catalog: Catalog,
  { versions }: Line,
  version: number,
  custom?: PropFormatter,
  room = Infinity
): string {
  const specs = catalog.propsOf(versions.map(({ kind }) => kind))
  const { props } = versions[version]
  const telling =
    versions.length === 1
      ? specs
      : specs.filter(({ name }) => versions.some((v) => v.props[name] !== versions[0].props[name]))
  const rank = versions.length > 1 ? String(version + 1) : ''
  if (telling.length > MAX_TELLING) return rank
  const texts = telling
    // The zeros in front of an address tell nothing
    .map((spec) => formatProp(spec, props[spec.name], custom).replace(/^0x0+(?=[^0])/, '0x'))
    .filter(Boolean)
  const all = texts.join(', ')
  if (all && (all.length <= room || room >= READABLE)) return all
  if (all && texts[0].length <= room) return texts[0]
  return rank
}

/** All that is known about a version. */
export function describeVersion(
  catalog: Catalog,
  { kind, hash, props }: Version,
  custom?: PropFormatter
): string[] {
  return [
    ...catalog
      .propsOf([kind])
      .map((spec) => `${propTitle(spec.name)}: ${formatProp(spec, props[spec.name], custom)}`),
    `${kind} ${shortHash(hash)}`
  ]
}

export interface Moment {
  column: number
  cell: number
  /** Null when nothing is known, or when it has not appeared yet */
  status: ChangeStatus | null
  /** The column compared with: the last one that is known */
  previous: number | null
}

/** What happened in each commit. */
export function lifeOf(cells: number[]): Moment[] {
  let previous: number | null = null
  return cells.map((cell, column) => {
    const before = previous
    if (cell === UNKNOWN) return { column, cell, status: null, previous: before }
    previous = column
    const was = before === null ? ABSENT : cells[before]
    const status =
      was === cell
        ? cell === ABSENT
          ? null
          : ChangeStatus.Unchanged
        : was === ABSENT
          ? ChangeStatus.Added
          : cell === ABSENT
            ? ChangeStatus.Removed
            : ChangeStatus.Modified
    return { column, cell, status, previous: before }
  })
}
