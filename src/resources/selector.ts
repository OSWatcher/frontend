/**
 * A selector names a node from a commit: a filesystem path, then optionally `::`, an entry point
 * relationship and the names below it (`/etc/app.conf::REL/name/name`). The API defines the format.
 */
const ENTRY = '::'

const encode = (name: string) => name.replace(/[%/:]/g, encodeURIComponent)

function decode(name: string): string {
  try {
    return decodeURIComponent(name)
  } catch {
    return name // A mistyped URL: the API explains it
  }
}

/** `parent` can also be a collection: `/etc/app.conf::REL`. */
export const childSelector = (parent: string, name: string) =>
  parent === '/' ? `/${encode(name)}` : `${parent}/${encode(name)}`

/** The names of a path as a value has it: `/etc/app.conf`. */
export const splitPath = (path: string) => path.split('/').filter(Boolean)

export function parentSelector(selector: string): string {
  const end = selector.lastIndexOf('/')
  return end <= 0 ? '/' : selector.slice(0, end)
}

export const collection = (source: string, rel: string) => `${source}${ENTRY}${rel}`

export interface ParsedSelector {
  /** The node an entry point attaches something to. Null in the tree of the commit itself */
  source: string | null
  rel: string | null
  /** What the names hang from: `/`, or the collection of the entry point */
  base: string
  names: string[]
}

export function parseSelector(selector: string): ParsedSelector {
  const cut = selector.lastIndexOf(ENTRY)
  const [rel, ...names] = selector.slice(cut < 0 ? 0 : cut + ENTRY.length).split('/')
  const decoded = names.map(decode)
  if (cut < 0) {
    return { source: null, rel: null, base: '/', names: selector === '/' ? [] : decoded }
  }
  const source = selector.slice(0, cut)
  return { source, rel, base: collection(source, rel), names: decoded }
}

/** For people: `/etc/app.conf › name/name`. */
export function describeSelector(selector: string): string {
  const { source, names } = parseSelector(selector)
  return source === null
    ? `/${names.join('/')}`
    : [describeSelector(source), names.join('/')].filter(Boolean).join(' › ')
}

/** `selector` without its first names, which are those of `at`. */
export const relativeTo = (at: string, selector: string) =>
  selector.slice(at === '/' ? 1 : at.length + 1)

export const resolveFrom = (at: string, relative: string) =>
  at === '/' ? `/${relative}` : `${at}/${relative}`

export interface Crumb {
  /** Null for a step that is not a name: the root, or an entry point */
  name: string | null
  rel: string | null
  at: string
}

/** Every step to a selector, itself included. */
export function crumbsOf(selector: string): Crumb[] {
  const { source, rel, base, names } = parseSelector(selector)
  let at = base
  return [
    ...(source === null ? [] : crumbsOf(source)),
    { name: null, rel, at },
    ...names.map((name) => ({ name, rel: null, at: (at = childSelector(at, name)) }))
  ]
}
