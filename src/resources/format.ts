import type { Catalog, PropSpec } from './catalog'

/** A custom renderer can format the properties it knows. Undefined for the others. */
export type PropFormatter = (name: string, value: unknown) => string | undefined

type Version = { kind: string; hash: string; props: Record<string, unknown> }

export const shortHash = (hash: string) => hash.slice(0, 8)

/** `data_type` → `Data type` */
export function propTitle(name: string): string {
  const words = name.replace(/_/g, ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export function formatProp(spec: PropSpec, value: unknown, custom?: PropFormatter): string {
  if (value === undefined || value === null) return ''
  if (value === '') return '(empty)'
  const text = custom?.(spec.name, value)
  if (text !== undefined) return text
  if (spec.format === 'flag') return Number(value) ? 'yes' : 'no'
  if (spec.format === 'hex' && /^\d+$/.test(String(value))) {
    const hex = BigInt(String(value)).toString(16).toUpperCase()
    // Stored as a string because it needs 64 bits: an address, not a size
    return `0x${spec.type === 'string' ? hex.padStart(16, '0') : hex}`
  }
  return String(value)
}

/** What a property is, or what it became: `0xB80 → 0x840`. */
export function formatChange(
  spec: PropSpec,
  before: Version | null,
  after: Version | null,
  custom?: PropFormatter
): string {
  const texts = [before, after].flatMap((version) =>
    version ? [formatProp(spec, version.props[spec.name], custom)] : []
  )
  return texts.length === 2 && texts[0] === texts[1] ? texts[0] : texts.join(' → ')
}

/** The properties that differ, or all of them for one version. */
export function describeProps(
  catalog: Catalog,
  before: Version | null,
  after: Version | null,
  custom?: PropFormatter
): string {
  const versions = [before, after].filter((version) => version !== null)
  const changed = catalog
    .propsOf(versions.map(({ kind }) => kind))
    .filter(({ name }) => versions.length < 2 || before!.props[name] !== after!.props[name])
  return changed
    .map((spec) => ({ spec, text: formatChange(spec, before, after, custom) }))
    .filter(({ text }) => text)
    .map(({ spec, text }) => `${propTitle(spec.name)}: ${text}`)
    .join(', ')
}

/** One line for all that differs: the properties, else the content. */
export function summarize(
  catalog: Catalog,
  before: Version | null,
  after: Version | null,
  custom?: PropFormatter
): string {
  const versions = [before, after].filter((version) => version !== null)
  return (
    describeProps(catalog, before, after, custom) ||
    versions.map(({ hash }) => shortHash(hash)).join(' → ')
  )
}
