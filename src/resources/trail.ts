import type { Catalog } from './catalog'
import { crumbsOf } from './selector'

/** The steps to a selector, as people know them. A file is not a container: it has no `at`. */
export function trailOf(
  catalog: Catalog,
  selector: string
): { label: string; at: string | null }[] {
  const crumbs = crumbsOf(selector)
  return crumbs.map(({ name, rel, at }, i) => {
    const attached = crumbs[i + 1]?.rel
    const entry = attached ? catalog.entry(attached) : undefined
    return {
      label: name === null ? catalog.entry(rel)?.title ?? rel ?? '' : name || '(unnamed)',
      at: attached && !(entry && catalog.isOnContainers(entry)) ? null : at
    }
  })
}
