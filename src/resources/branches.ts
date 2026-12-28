import type { CommitGraphQuery } from '@/graphql-types'

/**
 * The branch of each commit. Most commits are in several, as a branch of updates continues the main
 * one: they belong to the branch with the fewest commits of its own, which is the main one.
 */
export function branchOfCommits({ branches, commits }: CommitGraphQuery): Map<string, string> {
  const previous = new Map(commits.map(({ hash, previous }) => [hash, previous?.hash]))
  const uses = new Map<string, number>()
  const paths = branches.map(({ name, tracks }) => {
    const path: string[] = []
    for (let hash = tracks?.hash; hash; hash = previous.get(hash)) {
      path.push(hash)
      uses.set(hash, (uses.get(hash) ?? 0) + 1)
    }
    return { name, path }
  })
  const own = new Map(
    paths.map(({ name, path }) => [name, path.filter((hash) => uses.get(hash) === 1).length])
  )
  paths.sort((a, b) => own.get(a.name)! - own.get(b.name)! || b.path.length - a.path.length)
  const owner = new Map<string, string>()
  for (const { name, path } of paths) {
    for (const hash of path) if (!owner.has(hash)) owner.set(hash, name)
  }
  return owner
}

export interface BranchGroup<Column> {
  branch: string
  columns: Column[]
}

/**
 * By branch, in the order in which the branches come. A branch has its own order, not the one of the
 * dates: a security update of an old release comes before the next release.
 */
export function groupByBranch<Column>(
  columns: Column[],
  commitOf: (column: Column) => { hash: string; date: string },
  owners: Map<string, string>
): BranchGroup<Column>[] {
  // The newest commit of each branch comes first
  const ages = new Map([...owners.keys()].map((hash, age) => [hash, age]))
  const age = (column: Column) => ages.get(commitOf(column).hash) ?? 0
  const groups = new Map<string, Column[]>()
  for (const column of columns) {
    const branch = owners.get(commitOf(column).hash) ?? 'No branch'
    groups.set(branch, [...(groups.get(branch) ?? []), column])
  }
  return [...groups].map(([branch, columns]) => ({
    branch,
    columns: columns.sort(
      (a, b) => age(b) - age(a) || commitOf(a).date.localeCompare(commitOf(b).date)
    )
  }))
}
