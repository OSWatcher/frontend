import { defineStore } from 'pinia'
import { ref } from 'vue'

interface CommitInfo {
  hash: string
  name: string
}

/** The commits chosen on the home page to compare them, in that order, from any branch. */
export const useCommitSelectionStore = defineStore('commitSelection', () => {
  const commits = ref<CommitInfo[]>([])

  /** Counted from 1. Null when it is not selected */
  function rank(hash: string): number | null {
    return commits.value.findIndex((commit) => commit.hash === hash) + 1 || null
  }

  function toggle(hash: string, name: string) {
    commits.value = rank(hash)
      ? commits.value.filter((commit) => commit.hash !== hash)
      : [...commits.value, { hash, name }]
  }

  function clear() {
    commits.value = []
  }

  return { commits, rank, toggle, clear }
})
