import { computed, ref, shallowRef, watch } from 'vue'
import { MAX_PAGE } from '@/resources/api'

/**
 * Loads the pages of a list until there are as many items as wanted, again when the question
 * changes. The answers to an old question are dropped.
 */
export function usePages<Question, Page extends { next?: string | null }>(
  question: () => Question | null,
  load: (question: Question, first: number, after: string | null) => Promise<Page>,
  sizeOf: (page: Page) => number,
  wanted: () => number
) {
  const pages = shallowRef<Page[]>([])
  const loading = ref(false)
  const error = ref('')
  const count = computed(() => pages.value.reduce((sum, page) => sum + sizeOf(page), 0))
  const next = computed(() => pages.value.at(-1)?.next ?? null)
  let latest = 0

  async function loadMore() {
    const request = latest
    const asked = question()
    if (loading.value || asked === null) return
    loading.value = true
    error.value = ''
    try {
      while (pages.value.length === 0 || (next.value && count.value < wanted())) {
        const first = Math.min(MAX_PAGE, wanted() - count.value)
        const page = await load(asked, first, next.value)
        if (request !== latest) return
        pages.value = [...pages.value, page]
      }
    } catch (err) {
      if (request === latest) error.value = err instanceof Error ? err.message : String(err)
    } finally {
      if (request === latest) loading.value = false
    }
  }

  function reload() {
    latest++
    pages.value = []
    loading.value = false
    return loadMore()
  }

  watch(() => JSON.stringify(question()), reload, { immediate: true })
  watch(wanted, loadMore)
  return { pages, loading, error, count, next, reload }
}
