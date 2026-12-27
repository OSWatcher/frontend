import { MAX_PAGE, listRows, type Commits, type Row } from '@/resources/api'
import type { Catalog } from '@/resources/catalog'
import { saveFile } from './download'

/** Saves every change below `at` as JSON: only its direct children, or `deep`. */
export async function exportDiff(catalog: Catalog, commits: Commits, at: string, deep: boolean) {
  const changes: Row[] = []
  let after: string | null = null
  do {
    const page = await listRows(catalog, commits, at, { first: MAX_PAGE, after, deep })
    changes.push(...page.rows)
    after = page.next
  } while (after)

  const exported = {
    exportedAt: new Date().toISOString(),
    ...commits,
    selector: at,
    deep,
    changes: changes.map(({ selector, name, kind, status, before, after }) => ({
      selector,
      name,
      kind,
      status,
      before,
      after
    }))
  }
  const hashes = [commits.base, commits.target].map((hash) => hash?.slice(0, 7)).join('-vs-')
  saveFile(
    new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' }),
    `diff-${hashes}${deep ? '-full' : ''}.json`
  )
}
