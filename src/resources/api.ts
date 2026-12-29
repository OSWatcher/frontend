import type { TypedDocumentNode } from '@apollo/client/core'
import gqlClient from '@/graphql-client'
import {
  ChangeStatus,
  ChildrenDocument,
  CommitGraphDocument,
  DiffDocument,
  EntryPointsDocument,
  ResourcesDocument,
  type NodeRef,
  type ResourcesQuery,
  type VersionFieldsFragment
} from '@/graphql-types'
import { branchOfCommits } from './branches'
import type { Catalog } from './catalog'
import { childSelector, parseSelector } from './selector'

/** The largest page the API returns */
export const MAX_PAGE = 5000

/** The commits on screen: `base` is null when there is only one. */
export interface Commits {
  base: string | null
  target: string
  /** What the file on screen is called in `base`, when it has another name there */
  old?: string
}

/** The selector of the same thing in `base`. */
export const inBase = ({ old }: Commits, selector: string) => {
  const { source } = parseSelector(selector)
  return old && source !== null ? old + selector.slice(source.length) : selector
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
  /** Only on the first page */
  total: number | null
}

export interface ListOptions {
  first: number
  after?: string | null
  /** Part of the name, ignoring case */
  filter?: string
  /** All but UNCHANGED by default. Only for two commits */
  status?: ChangeStatus[]
  /** Everything below, not only the children. Only for two commits */
  deep?: boolean
  /** For a parent given by its selector: its names may differ by case */
  ignoreCase?: boolean
}

export async function query<Result, Variables extends object>(
  document: TypedDocumentNode<Result, Variables>,
  variables: Variables,
  { cache = true } = {}
): Promise<Result> {
  const fetchPolicy = cache ? 'cache-first' : 'no-cache'
  return (await gqlClient.query({ query: document, variables, fetchPolicy })).data
}

/** The branch of every commit */
export const loadBranches = async () => branchOfCommits(await query(CommitGraphDocument, {}))

/** The list of what is below a node: `parent` is a selector, or an item of another list. */
export async function listRows(
  catalog: Catalog,
  commits: Commits,
  parent: string | Row,
  { first, after = null, filter = '', status, deep = false, ignoreCase = false }: ListOptions
): Promise<Page> {
  const { base, target } = commits
  const selector = typeof parent === 'string' ? parent : parent.selector
  // A side where the parent does not exist is asked by name: the API compares with nothing
  const ref = (commit: string, side: 'before' | 'after'): NodeRef => {
    const at = side === 'before' ? inBase(commits, selector) : selector
    if (typeof parent === 'string') return { commit, selector: at, ignoreCase }
    const version = parent[side]
    return version
      ? { kind: version.kind, hash: version.hash }
      : { commit, selector: at, kind: parent.kind }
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

  const { diff } = await query(DiffDocument, {
    base: ref(base, 'before'),
    target: ref(target, 'after'),
    maxDepth: deep ? null : 1,
    status: status?.length ? status : null,
    nameContains: filter || null,
    first,
    after,
    withTotal: !after
  })
  return {
    next: diff.next ?? null,
    total: diff.totalCount ?? null,
    rows: diff.items.map(({ status, kind, names, before = null, after = null }) => ({
      // Without a name, it is the compared node itself
      ...row(
        names.at(-1) ?? parseSelector(selector).names.at(-1) ?? '',
        kind,
        names.reduce(childSelector, selector),
        (after ?? before)!
      ),
      status,
      before,
      after,
      hasChildren: catalog.isContainer(kind)
    }))
  }
}

type Resource = ResourcesQuery['resources']['items'][number]

/** A node that something is attached to, in one of the commits or in both. */
export interface Source {
  path: string
  rel: string
  before: Resource | null
  after: Resource | null
}

async function resourcesOf(commit: string, rel: string, count: number): Promise<Resource[]> {
  const items: Resource[] = []
  let after: string | null = null
  do {
    const { resources }: ResourcesQuery = await query(ResourcesDocument, {
      commit,
      rel,
      first: Math.min(count, MAX_PAGE),
      after
    })
    items.push(...resources.items)
    after = resources.next ?? null
  } while (after && items.length < count)
  return items
}

/** What an entry point is attached to: the first ones, or all of them. */
export async function listSources(
  { base, target }: Commits,
  rel: string,
  count = Infinity
): Promise<Source[]> {
  const [before, after] = await Promise.all([
    base ? resourcesOf(base, rel, count) : [],
    resourcesOf(target, rel, count)
  ])
  const sources = new Map<string, Source>()
  const add = (side: 'before' | 'after', resource: Resource) => {
    const { path } = resource
    const source = sources.get(path) ?? { path, rel, before: null, after: null }
    sources.set(path, { ...source, [side]: resource })
  }
  before.forEach((resource) => add('before', resource))
  after.forEach((resource) => add('after', resource))
  return [...sources.values()]
}

/** The entry points that attach something in one of the commits. */
export async function listEntryPoints({ base, target }: Commits): Promise<string[]> {
  const commits = base ? [base, target] : [target]
  const found = await Promise.all(commits.map((commit) => query(EntryPointsDocument, { commit })))
  return found.flatMap(({ entryPoints }) => entryPoints)
}
