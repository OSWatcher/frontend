import type { TypedDocumentNode } from '@apollo/client/core'
import gqlClient from '@/graphql-client'
import {
  ChangeStatus,
  ChildrenDocument,
  DiffDocument,
  ResourcesDocument,
  type NodeRef,
  type ResourcesQuery,
  type VersionFieldsFragment
} from '@/graphql-types'
import type { Catalog } from './catalog'
import { childSelector, parseSelector } from './selector'

/** The largest page the API returns */
export const MAX_PAGE = 5000

/** The commits on screen: `base` is null when there is only one. */
export interface Commits {
  base: string | null
  target: string
}

/** An item of a list. With one commit, there is no status and `after` is the item. */
export interface Row {
  key: string
  name: string
  selector: string
  kind: string
  status: ChangeStatus | null
  before: VersionFieldsFragment | null
  after: VersionFieldsFragment | null
  hasChildren: boolean
}

export interface Page {
  rows: Row[]
  next: string | null
  /** Only on the first page, and unknown for a filtered diff */
  total: number | null
}

export interface ListOptions {
  first: number
  after?: string | null
  /** Part of the name of a child, ignoring case */
  filter?: string
  /** All but UNCHANGED by default. Only for two commits */
  status?: ChangeStatus[]
  /** Everything below, not only the children. Only for two commits */
  deep?: boolean
}

export async function query<Result, Variables extends object>(
  document: TypedDocumentNode<Result, Variables>,
  variables: Variables
): Promise<Result> {
  return (await gqlClient.query({ query: document, variables })).data
}

/** The list of what is below a node: `parent` is a selector, or an item of another list. */
export async function listRows(
  catalog: Catalog,
  { base, target }: Commits,
  parent: string | Row,
  { first, after = null, filter = '', status, deep = false }: ListOptions
): Promise<Page> {
  const selector = typeof parent === 'string' ? parent : parent.selector
  // A side where the parent does not exist is asked by name: the API compares with nothing
  const ref = (commit: string, side: 'before' | 'after'): NodeRef => {
    if (typeof parent === 'string') return { commit, selector }
    const version = parent[side]
    return version
      ? { kind: version.kind, hash: version.hash }
      : { commit, selector, kind: parent.kind }
  }
  const row = (name: string, kind: string, at: string, version: { hash: string }) => ({
    key: `${at} ${kind} ${version.hash}`,
    name,
    selector: at,
    kind
  })

  if (!base) {
    const { children } = await query(ChildrenDocument, {
      of: ref(target, 'after'),
      nameContains: filter || null,
      first,
      after,
      withTotal: !after
    })
    if (!children) throw new Error('This does not exist in this commit.')
    return {
      next: children.next ?? null,
      total: children.totalCount ?? null,
      rows: children.items.map(({ name, node }) => ({
        ...row(name, node.kind, childSelector(selector, name), node),
        status: null,
        before: null,
        after: node,
        hasChildren: node.hasChildren
      }))
    }
  }

  const rows: Row[] = []
  let next = after
  let total: number | null = null
  // The API cannot filter a diff by name: read on until there is something to show
  do {
    const { diff } = await query(DiffDocument, {
      base: ref(base, 'before'),
      target: ref(target, 'after'),
      maxDepth: deep ? null : 1,
      status: status?.length ? status : null,
      first: filter ? MAX_PAGE : first,
      after: next,
      withTotal: !next && !filter,
      // Ten times slower than the path, which is the name of a child. Unnamed ones match no filter
      withNames: !filter
    })
    total ??= diff.totalCount ?? null
    next = diff.next ?? null
    for (const { status, kind, path, names = [path], before = null, after = null } of diff.items) {
      // Without a name, it is the compared node itself
      const at = names.reduce(childSelector, selector)
      const name = names.at(-1) ?? parseSelector(selector).names.at(-1) ?? ''
      if (!name.toLowerCase().includes(filter.toLowerCase())) continue
      rows.push({
        ...row(name, kind, at, (after ?? before)!),
        status,
        before,
        after,
        hasChildren: catalog.isContainer(kind)
      })
    }
  } while (filter && next && rows.length < first)
  return { rows, next, total }
}

type Resource = ResourcesQuery['resources']['items'][number]

/** A node that something is attached to, in one of the commits or in both. */
export interface Source {
  path: string
  rel: string
  before: Resource | null
  after: Resource | null
}

async function resourcesOf(commit: string): Promise<Resource[]> {
  const items: Resource[] = []
  let after: string | null = null
  do {
    const { resources }: ResourcesQuery = await query(ResourcesDocument, {
      commit,
      first: MAX_PAGE,
      after
    })
    items.push(...resources.items)
    after = resources.next ?? null
  } while (after)
  return items
}

export async function listSources({ base, target }: Commits): Promise<Source[]> {
  const [before, after] = await Promise.all([base ? resourcesOf(base) : [], resourcesOf(target)])
  const sources = new Map<string, Source>()
  const add = (side: 'before' | 'after', resource: Resource) => {
    const { path, rel } = resource
    const key = `${path} ${rel}`
    const source = sources.get(key) ?? { path, rel, before: null, after: null }
    sources.set(key, { ...source, [side]: resource })
  }
  before.forEach((resource) => add('before', resource))
  after.forEach((resource) => add('after', resource))
  return [...sources.values()]
}
