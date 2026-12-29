import type { ManifestsQuery } from '@/graphql-types'
import { propTitle } from './format'

type Manifest = ManifestsQuery['manifests'][number]
export type PropSpec = Manifest['kinds'][number]['props'][number]

/** A way into a resource: the tree of a commit, or what is attached to its files. */
export interface Entry {
  /** Null for the tree of the commit, which selectors reach without naming a relationship */
  rel: string | null
  /** Empty for an attribute without one */
  title: string
  /** Null for an attribute, only shown on the node it is attached to */
  display: string | null
  /** The kinds it is attached to */
  from: string[]
  /** The kinds it leads to */
  kinds: string[]
}

/** The time axis is fixed: manifests do not describe it. */
const COMMIT = 'Commit'

/** Everything the manifests say. No resource kind is named in the source code. */
export class Catalog {
  readonly entries: Entry[] = []
  readonly root: Entry
  private readonly children = new Map<string, string[]>()
  private readonly props = new Map<string, PropSpec[]>()

  constructor(manifests: Manifest[]) {
    let root: Entry | undefined
    for (const { kinds, edges } of manifests) {
      for (const { name, props } of kinds) this.props.set(name, props)
      for (const { from, rel, to, entryPoint, display, title } of edges) {
        if (!entryPoint) {
          this.children.set(from, [...(this.children.get(from) ?? []), to])
          continue
        }
        const same = from !== COMMIT && this.entries.find((entry) => entry.rel === rel)
        if (same) {
          same.kinds.push(to)
          same.from.push(from)
          continue
        }
        const entry: Entry = {
          rel: from === COMMIT ? null : rel,
          title: title ?? '',
          display: display ?? null,
          from: [from],
          kinds: [to]
        }
        if (from === COMMIT) root = entry
        else this.entries.push(entry)
      }
    }
    if (!root) throw new Error('The database has no manifest for the content of a commit')
    this.root = root
    this.entries.unshift(root)
  }

  entry(rel: string | null): Entry | undefined {
    return this.entries.find((entry) => entry.rel === rel)
  }

  isContainer(kind: string): boolean {
    return this.children.has(kind)
  }

  /**
   * What tells this kind from the others that are below the same one: a list shows containers and
   * leaves differently, but not two kinds of leaves. Null when none of them look the same.
   */
  groupOf(kind: string): { title: string; rank: number } | null {
    for (const [parent, kinds] of this.children) {
      const containers = kinds.filter((other) => this.isContainer(other))
      const areAlike = containers.length > 1 || kinds.length - containers.length > 1
      if (!areAlike || !kinds.includes(kind)) continue
      // `BoxLargeLid` below `Box` → `Large lid`
      const words = (kind.startsWith(parent) && kind.slice(parent.length)) || kind
      return {
        title: propTitle(words.replace(/(?<=[a-z])(?=[A-Z])/g, '_').toLowerCase()),
        rank: kinds.indexOf(kind)
      }
    }
    return null
  }

  /** Can something refer to a node of these kinds, or to what is below it? */
  isReferred(kinds: string[]): boolean {
    return this.kindsBelow({ kinds }).some((kind) =>
      this.props.get(kind)?.some(({ refs }) => refs.length > 0)
    )
  }

  /** The kinds an entry point leads to, and all that is below them. */
  kindsBelow({ kinds }: Pick<Entry, 'kinds'>): string[] {
    const seen = new Set(kinds)
    for (const kind of seen) this.children.get(kind)?.forEach((child) => seen.add(child))
    return [...seen]
  }

  /** The ways into what is attached to the files and directories of a commit, attributes included. */
  get attached(): (Entry & { rel: string })[] {
    const tree = this.kindsBelow(this.root)
    return this.entries.filter(
      (entry): entry is Entry & { rel: string } =>
        entry.rel !== null && entry.from.some((kind) => tree.includes(kind))
    )
  }

  /** The kinds that are this many names below an item of an entry point. */
  kindsAt({ kinds }: Entry, depth: number): string[] {
    for (let i = 0; i < depth; i++) {
      kinds = [...new Set(kinds.flatMap((kind) => this.children.get(kind) ?? []))]
    }
    return kinds
  }

  /** Is it attached to directories? */
  isOnContainers({ from }: Entry): boolean {
    return from.some((kind) => this.isContainer(kind))
  }

  /** The leaves of the tree of a commit are files: their content can be downloaded. */
  isFile(kind: string): boolean {
    return !this.isContainer(kind) && this.kindsBelow(this.root).includes(kind)
  }

  /** The properties of these kinds, each name once. */
  propsOf(kinds: string[]): PropSpec[] {
    const specs = kinds.flatMap((kind) => this.props.get(kind) ?? [])
    return specs.filter(({ name }, i) => specs.findIndex((spec) => spec.name === name) === i)
  }
}
