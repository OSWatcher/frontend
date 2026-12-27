import type { LocationQuery, RouteLocationNormalized, RouteLocationRaw } from 'vue-router'
import { writeState, type InspectorState } from '@/composables/useInspectorRoute'
import { rendererOf, reveal } from '@/renderers'
import { listSources } from '@/resources/api'
import { childSelector, collection, parseSelector } from '@/resources/selector'
import { defaultSource, sourceSelector } from '@/resources/sources'
import { useManifestStore } from '@/stores/manifests'

/** The parameters of the links shared before the URL held a selector. */
const OLD = ['tab', 'path', 'directory', 'highlight', 'regHive', 'blobPath']

const names = (path: string) => path.split('/').filter(Boolean)
const below = (selector: string, path: string) => names(path).reduce(childSelector, selector)

async function translate(to: RouteLocationNormalized): Promise<Partial<InspectorState>> {
  const text = (name: string) => (to.query[name] as string | undefined) ?? ''
  const catalog = await useManifestStore().load()
  // The old tabs were the entry points of today, by their titles
  const tab = (text('regHive') && 'registry') || text('pdbTab') || text('tab')
  const title = tab === 'pdb' ? 'symbols' : tab
  const entry = catalog.entries.find(
    (entry) => entry.display && entry.title.toLowerCase() === title
  )

  if (!entry?.rel) {
    const directory = below('/', text('directory') || text('path'))
    const file = text('highlight')
    return file ? reveal(catalog.root, childSelector(directory, file)) : { at: directory }
  }

  const { rel } = entry
  if (text('blobPath')) {
    const at = collection(below('/', text('blobPath')), rel)
    const item = text('symbolName') || text('structName')
    return item ? reveal(entry, childSelector(at, item)) : { at }
  }

  // A hive was given by the name of its file
  const hive = text('regHive').toLowerCase()
  const sources = await listSources({
    base: (to.params.baseHash as string) || null,
    target: (to.params.diffeeHash ?? to.params.commitHash) as string
  })
  const source = hive
    ? sources.find(
        ({ path, rel }) =>
          rel === entry.rel && parseSelector(path).names.at(-1)?.toLowerCase() === hive
      )
    : defaultSource(sources, rel)
  if (!source) return {}
  const at = below(sourceSelector(source, rendererOf(entry)), text('regPath'))
  const key = text('regHighlight')
  return key ? reveal(entry, childSelector(at, key)) : { at }
}

/** Sends the links of the previous version to the same place in this one. */
export async function redirectOldLink(
  to: RouteLocationNormalized
): Promise<RouteLocationRaw | true> {
  const isOld = (query: LocationQuery) => OLD.some((name) => name in query)
  if (!isOld(to.query)) return true
  const branch = to.query.branch as string | undefined
  let state: Partial<InspectorState> = {}
  try {
    state = await translate(to)
  } catch (error) {
    // The inspector will load the same data, and say what is wrong
    console.error('The old link could not be translated:', error)
  }
  return { path: to.path, query: writeState({ branch, ...state }), replace: true }
}
