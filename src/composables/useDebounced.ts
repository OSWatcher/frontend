import { computed, onUnmounted, ref, watch } from 'vue'

/** The text of an input, applied when the typing stops. */
export function useDebounced(applied: () => string, apply: (text: string) => void) {
  const typed = ref(applied())
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(applied, (text) => (typed.value = text))
  onUnmounted(() => clearTimeout(timer))

  return computed({
    get: () => typed.value,
    set(text) {
      typed.value = text
      clearTimeout(timer)
      timer = setTimeout(() => text !== applied() && apply(text), 300)
    }
  })
}
