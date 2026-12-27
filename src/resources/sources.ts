import type { Renderer } from '@/renderers'
import type { Source } from './api'
import { childSelector, collection } from './selector'

/** The one to show first: something that differs, when comparing. */
export function defaultSource(sources: Source[], rel: string): Source | undefined {
  const candidates = sources.filter((source) => source.rel === rel)
  return (
    candidates.find(({ before, after }) => before && after && before.hash !== after.hash) ??
    candidates[0]
  )
}

/** Where to start in a source: at its only item, if there is something to browse in it. */
export function sourceSelector({ path, rel, before, after }: Source, { expand }: Renderer): string {
  const at = collection(path, rel)
  const roots = [before, after].filter((resource) => resource !== null).map(({ root }) => root)
  const root = roots[0]
  return expand === 'inline' &&
    root &&
    roots.every((other) => other?.name === root.name && other.node.hasChildren)
    ? childSelector(at, root.name)
    : at
}
