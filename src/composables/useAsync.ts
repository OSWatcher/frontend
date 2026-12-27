import { ref, shallowRef, watch } from 'vue'

/** Loads what `source` asks for, again when it changes. The answer to an old question is dropped. */
export function useAsync<Question, Answer>(
  source: () => Question | null,
  load: (question: Question) => Promise<Answer>
) {
  const data = shallowRef<Answer | null>(null)
  const error = ref('')
  const loading = ref(false)
  let latest = 0

  async function reload() {
    const request = ++latest
    const question = source()
    data.value = null
    error.value = ''
    loading.value = question !== null
    if (question === null) return
    try {
      const answer = await load(question)
      if (request === latest) data.value = answer
    } catch (err) {
      if (request === latest) error.value = err instanceof Error ? err.message : String(err)
    } finally {
      if (request === latest) loading.value = false
    }
  }

  // By value: the same question asked by a new object is not a new one
  watch(() => JSON.stringify(source()), reload, { immediate: true })
  return { data, error, loading, reload }
}
