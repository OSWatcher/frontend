import type { Component } from 'vue'
import ResourceListing from '@/components/ResourceListing.vue'
import type { Commits } from '@/resources/api'
import type { Catalog, Entry } from '@/resources/catalog'
import type { PropFormatter } from '@/resources/format'
import {
  childSelector,
  collection,
  parentSelector,
  parseSelector,
  relativeTo
} from '@/resources/selector'
import type { InspectorState } from '@/composables/useInspectorRoute'
import StructRenderer from './struct/StructRenderer.vue'
import { formatStructProp } from './struct/dataType'

/**
 * What a renderer receives. It reads the rest from the URL (`useInspectorRoute`): one commit or
 * two, the selector to show, the filter.
 */
export interface RendererProps {
  catalog: Catalog
  commits: Commits
  entry: Entry
  renderer: Renderer
}

export interface Renderer {
  component: Component
  /**
   * What an opened item shows. `inline`: its children, below it, and the selector of the URL can go
   * down to any container. `panel`: whatever the renderer draws for the opened items.
   * Without it, the list is flat.
   */
  expand?: 'inline' | 'panel'
  /** For properties that need more than the format of the manifest */
  formatProp?: PropFormatter
}

const TREE: Renderer = { component: ResourceListing, expand: 'inline' }

/** By the `display` of the entry points in the manifests. */
const renderers: Record<string, Renderer> = {
  tree: TREE,
  table: { component: ResourceListing },
  struct: { component: StructRenderer, expand: 'panel', formatProp: formatStructProp }
}

/** The tree can show anything: it serves the displays this version does not know. */
export const rendererOf = (entry: Entry): Renderer => renderers[entry.display ?? ''] ?? TREE

/** Where the inspector shows an item: in its container, selected. */
export function reveal(entry: Entry, selector: string): Partial<InspectorState> {
  const { source, rel, names } = parseSelector(selector)
  const { expand } = rendererOf(entry)
  if (names.length === 0) return { at: selector }
  if (expand === 'inline') {
    const at = parentSelector(selector)
    return { at, select: relativeTo(at, selector) }
  }
  // Only the items attached to the source are listed: filter, as there can be thousands
  const at = source === null ? '/' : collection(source, rel!)
  const item = relativeTo(at, childSelector(at, names[0]))
  const select = relativeTo(at, selector)
  return {
    at,
    filter: names[0],
    open: expand === 'panel' ? [item] : [],
    select: expand === 'panel' && select === item ? '' : select
  }
}
