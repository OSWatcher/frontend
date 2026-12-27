import type { Catalog } from './catalog'
import { crumbsOf } from './selector'

/** The steps to a selector, as people know them. A file is not a container: it has no `at`. */
export function trailOf(
  catalog: Catalog,
  selector: string
): { label: string; at: string | null }[] {
  const crumbs = crumbsOf(selector)
  return crumbs.map(({ name, rel, at }, i) => ({
    label: name === null ? catalog.entry(rel)?.title ?? rel ?? '' : name || '(unnamed)',
    at: crumbs[i + 1]?.rel ? null : at
  }))
}
