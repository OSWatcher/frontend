<script setup lang="ts">
import { computed, h, onUnmounted, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter, type LocationQueryRaw } from 'vue-router'
import {
  NAlert,
  NButton,
  NCheckbox,
  NDataTable,
  NEmpty,
  NIcon,
  NInput,
  NModal,
  NSpin,
  NSwitch,
  NTab,
  NTabs,
  type DataTableColumns
} from 'naive-ui'
import { SearchOutline } from '@vicons/ionicons5'
import { inspectorPath, readState, writeState } from '@/composables/useInspectorRoute'
import gqlClient from '@/graphql-client'
import {
  CommitHistoryDirection,
  SearchNamesDocument,
  type CommitRange,
  type SearchNamesSubscription
} from '@/graphql-types'
import { reveal } from '@/renderers'
import type { Entry } from '@/resources/catalog'
import { describeSelector, parseSelector } from '@/resources/selector'
import { useManifestStore } from '@/stores/manifests'

/**
 * Search the names of everything the manifests describe. The URL holds the search: `search` is the
 * term, `in` the titles of the entry points, `case` to respect the case.
 */
const props = defineProps<{ commitName: string | null }>()

type Match = SearchNamesSubscription['searchNamesStream']

const route = useRoute()
const router = useRouter()
const manifests = useManifestStore()

const texts = (name: string) => [route.query[name]].flat().filter((text) => !!text) as string[]
const isOpen = computed(() => 'search' in route.query)
const entries = computed(() => manifests.catalog?.entries.filter(({ display }) => display) ?? [])

const go = (search: LocationQueryRaw) => router.push({ query: { ...route.query, ...search } })
const close = () => go({ search: undefined, in: undefined, case: undefined })

// ===================================================================
// FORM
// ===================================================================

const term = ref('')
const titles = ref<string[]>([])
const caseSensitive = ref(false)

watch(
  () => isOpen.value && [route.query.search, texts('in'), entries.value],
  () => {
    if (!isOpen.value) return
    manifests.load().catch(() => (error.value = 'The search is unavailable.'))
    const here = manifests.catalog?.entry(parseSelector(readState(route.query).at).rel)
    term.value = texts('search')[0] ?? ''
    titles.value = texts('in').length ? texts('in') : here ? [here.title] : []
    caseSensitive.value = 'case' in route.query
  },
  { immediate: true }
)

const toggleTitle = (title: string, checked: boolean) =>
  (titles.value = checked
    ? [...titles.value, title]
    : titles.value.filter((other) => other !== title))

function submit() {
  if (!term.value.trim() || titles.value.length === 0) return
  const search = { search: term.value, in: titles.value }
  const target = {
    query: { ...route.query, ...search, case: caseSensitive.value ? '1' : undefined }
  }
  // The same search again: the URL does not change
  if (router.resolve(target).fullPath === route.fullPath) run()
  else router.push(target)
}

// ===================================================================
// SEARCH
// ===================================================================

/** One commit in its inspector. Elsewhere, all the history of the branch */
const range = computed<CommitRange | null>(() => {
  const direction = CommitHistoryDirection.Backward
  const { commitHash, diffeeHash } = route.params as Record<string, string | undefined>
  if (commitHash) return { startRef: commitHash, endRef: commitHash, direction }
  const startRef = diffeeHash ?? readState(route.query).branch
  return startRef ? { startRef, direction, include_updates: true } : null
})

const matches = shallowRef<Match[]>([])
const isSearching = ref(false)
const error = ref('')
let stop = () => {}
onUnmounted(() => stop())

function run() {
  stop()
  matches.value = []
  error.value = ''
  isSearching.value = false
  const { catalog } = manifests
  const [search] = texts('search')
  if (!catalog || !search) return
  if (!range.value) {
    error.value = 'No branch is selected. Select a branch on the home page first.'
    return
  }

  const chosen = entries.value.filter(({ title }) => texts('in').includes(title))
  // They come one by one, by thousands: show them in batches
  const found: Match[] = []
  const show = () => {
    if (found.length > matches.value.length) matches.value = [...found]
  }
  const timer = setInterval(show, 200)
  const finish = (message = '') => {
    clearInterval(timer)
    show()
    error.value = message
    isSearching.value = false
  }

  isSearching.value = true
  const subscription = gqlClient
    .subscribe({
      query: SearchNamesDocument,
      variables: {
        input: {
          term: search,
          range: range.value,
          kinds: chosen.flatMap((entry) => catalog.kindsBelow(entry)),
          caseSensitive: 'case' in route.query
        }
      }
    })
    .subscribe({
      next: ({ data }) => data && found.push(data.searchNamesStream),
      error: (err) => {
        console.error('Search failed:', err)
        finish('The search stopped because of an error. Results may be missing.')
      },
      complete: () => finish()
    })
  stop = () => {
    clearInterval(timer)
    subscription.unsubscribe()
  }
}

watch(
  () =>
    JSON.stringify([texts('search'), texts('in'), texts('case'), range.value, !manifests.catalog]),
  run,
  { immediate: true }
)

// ===================================================================
// RESULTS
// ===================================================================

const entryOf = ({ selector }: Match) => manifests.catalog!.entry(parseSelector(selector).rel)!

const groups = computed(() => {
  const byEntry = new Map<Entry, Match[]>()
  for (const match of matches.value) {
    const entry = entryOf(match)
    const found = byEntry.get(entry)
    if (found) found.push(match)
    else byEntry.set(entry, [match])
  }
  return entries.value
    .filter((entry) => byEntry.has(entry))
    .map((entry) => ({ title: entry.title, matches: byEntry.get(entry)! }))
})
const chosenGroup = ref('')
const group = computed(
  () => groups.value.find(({ title }) => title === chosenGroup.value) ?? groups.value[0]
)

function highlight(text: string) {
  const term = texts('search')[0] ?? ''
  const at = text.toLowerCase().lastIndexOf(term.toLowerCase())
  if (at < 0) return text
  const end = at + term.length
  return h('span', [
    text.slice(0, at),
    h('mark', { class: 'search-highlight' }, text.slice(at, end)),
    text.slice(end)
  ])
}

const columns: DataTableColumns<Match> = [
  {
    title: 'Commit',
    key: 'commit',
    width: 220,
    ellipsis: { tooltip: true },
    sorter: (a, b) => a.commit.name.localeCompare(b.commit.name),
    render: ({ commit }) => commit.name
  },
  {
    title: 'Path',
    key: 'selector',
    ellipsis: { tooltip: true },
    sorter: (a, b) => a.selector.localeCompare(b.selector),
    render: ({ selector }) => highlight(describeSelector(selector))
  }
]

function open(match: Match) {
  const { branch } = readState(route.query)
  const place = reveal(entryOf(match), match.selector)
  router.push({
    path: inspectorPath({ base: null, target: match.commit.hash }),
    query: writeState({ branch, ...place, kind: place.select && match.kind })
  })
}
</script>

<template>
  <NModal
    :show="isOpen"
    preset="card"
    title="Search"
    class="search-modal"
    :style="{ width: '1200px', maxWidth: '95vw' }"
    @update:show="close"
  >
    <form class="search" @submit.prevent="submit">
      <NInput
        v-model:value="term"
        :placeholder="props.commitName ? `Search in ${props.commitName}...` : 'Search names...'"
        :input-props="{ 'aria-label': 'Search' }"
        size="large"
        clearable
        autofocus
        @keydown.enter.prevent="submit"
      >
        <template #prefix><NIcon :component="SearchOutline" /></template>
      </NInput>

      <div class="options">
        <span>Search in:</span>
        <NCheckbox
          v-for="{ title } in entries"
          :key="title"
          :checked="titles.includes(title)"
          @update:checked="(checked: boolean) => toggleTitle(title, checked)"
        >
          {{ title }}
        </NCheckbox>
        <label class="case"
          ><NSwitch v-model:value="caseSensitive" size="small" /> Case sensitive</label
        >
        <NButton type="primary" attr-type="submit" :disabled="!term.trim() || titles.length === 0"
          >Search</NButton
        >
      </div>

      <NAlert v-if="error" type="error" title="Search failed">{{ error }}</NAlert>

      <template v-if="group">
        <NTabs
          :value="group.title"
          type="line"
          @update:value="(title: string) => (chosenGroup = title)"
        >
          <NTab
            v-for="{ title, matches: found } in groups"
            :key="title"
            :name="title"
            :tab="`${title} (${found.length})`"
          />
        </NTabs>
        <NDataTable
          :columns="columns"
          :data="group.matches"
          :row-key="({ commit, selector, kind }: Match) => `${commit.hash} ${selector} ${kind}`"
          :row-props="(match: Match) => ({ style: 'cursor: pointer', onClick: () => open(match) })"
          size="small"
          virtual-scroll
          :max-height="450"
        />
      </template>
      <NEmpty
        v-else-if="texts('search').length > 0 && !isSearching && !error"
        :description="`No results found for “${texts('search')[0]}”`"
      />
    </form>

    <template #footer>
      <span v-if="isSearching"><NSpin :size="14" /> Searching… {{ matches.length }} found</span>
      <span v-else-if="matches.length > 0">{{ matches.length }} found</span>
    </template>
  </NModal>
</template>

<style scoped>
.search {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.options {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.case {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

:deep(.search-highlight) {
  background: #fef08a;
  color: #854d0e;
  font-weight: 600;
}
</style>
