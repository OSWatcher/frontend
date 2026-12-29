<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { NAlert, NButton, NSelect, NSpin, NTab, NTabs } from 'naive-ui'
import InspectorHeader from '@/components/InspectorHeader.vue'
import NodeDetails from '@/components/NodeDetails.vue'
import { useAsync } from '@/composables/useAsync'
import { inspectorPath, useInspectorRoute, writeState } from '@/composables/useInspectorRoute'
import { matrixLink } from '@/composables/useSpanRoute'
import { FetchCommitDocument } from '@/graphql-types'
import { rendererOf } from '@/renderers'
import { inBase, listEntryPoints, listSources, query, type Source } from '@/resources/api'
import { describeSelector, parseSelector } from '@/resources/selector'
import { defaultSource, sourceSelector } from '@/resources/sources'
import { useManifestStore } from '@/stores/manifests'

/** One commit, or the difference between two. The tabs and what they show come from the manifests. */
const route = useRoute()
const router = useRouter()
const manifests = useManifestStore()
const { state, commits, selected, browse } = useInspectorRoute()

const { error: manifestError, reload: reloadManifests } = useAsync(() => true, manifests.load)

async function fetchCommit(hash: string) {
  const { commits } = await query(FetchCommitDocument, { hash })
  if (!commits[0]) throw new Error(`There is no commit ${hash}`)
  return commits[0]
}

const pair = computed(() => ({ base: commits.value.base, target: commits.value.target }))
const { data: details, error: commitError } = useAsync(
  () => pair.value,
  async ({ base, target }) => {
    const [before, after] = await Promise.all([
      base ? fetchCommit(base) : null,
      fetchCommit(target)
    ])
    return { base: before, target: after }
  }
)

const place = computed(() => parseSelector(state.value.at))

const {
  data: entryPoints,
  error: entryPointsError,
  loading: loadingEntryPoints,
  reload: reloadEntryPoints
} = useAsync(() => pair.value, listEntryPoints)

/** The files of the open tab. There can be tens of thousands: what is on screen does not wait for them */
const {
  data: sources,
  error: sourcesError,
  loading: loadingSources,
  reload: reloadSources
} = useAsync(
  () => (place.value.rel ? { commits: pair.value, rel: place.value.rel } : null),
  ({ commits, rel }) => listSources(commits, rel)
)
const entry = computed(() => manifests.catalog?.entry(place.value.rel))
const renderer = computed(() => entry.value && rendererOf(entry.value))

const tabs = computed(() =>
  (manifests.catalog?.entries ?? []).filter(
    ({ rel, display }) =>
      display && (rel === null || rel === place.value.rel || entryPoints.value?.includes(rel))
  )
)
const tabName = (rel: string | null) => rel ?? ''

const selectorOf = (source: Source) => {
  const attached = manifests.catalog!.entry(source.rel)!
  return sourceSelector(source, rendererOf(attached))
}

/** The tab that was asked for, until it is known what to show in it */
const opening = ref<string | null>(null)
const openingError = ref('')

async function openTab(name: string) {
  opening.value = name
  openingError.value = ''
  try {
    // Of one commit, the first file will do. Of two, one that differs
    const found = name ? await listSources(pair.value, name, pair.value.base ? undefined : 1) : []
    if (opening.value !== name) return
    const source = defaultSource(found)
    browse(source ? selectorOf(source) : '/')
  } catch (err) {
    if (opening.value === name) openingError.value = err instanceof Error ? err.message : `${err}`
  }
  if (opening.value === name) opening.value = null
}

function retryEntryPoints() {
  openingError.value = ''
  reloadEntryPoints()
}

const sourceOptions = computed(() => {
  const { source } = place.value
  const { base, old } = commits.value
  // The one on screen has a name before the list is there
  if (!sources.value) return source ? [{ label: describeSelector(source), value: source }] : []
  return sources.value.map(({ path, before, after }) => {
    const change = !base
      ? ''
      : old && path === source
        ? `, before: ${describeSelector(old)}`
        : !before
          ? ' (added)'
          : !after
            ? ' (removed)'
            : before.hash === after.hash
              ? ' (unchanged)'
              : ''
    return { label: describeSelector(path) + change, value: path }
  })
})

function openSource(path: string) {
  const source = sources.value?.find((source) => source.path === path)
  if (source) browse(selectorOf(source))
}

/** What the details are about: the selected item, else the container on screen if it has values */
const described = computed(() => {
  const { rel, names } = place.value
  const { catalog } = manifests
  if (selected.value || !catalog || !entry.value || !rel || names.length === 0) {
    return selected.value
  }
  const kinds = catalog
    .kindsAt(entry.value, names.length - 1)
    .filter((kind) => catalog.isContainer(kind))
  return catalog.propsOf(kinds).length > 0 ? state.value.at : null
})

const removeComparison = () =>
  router.push({
    path: inspectorPath({ base: null, target: commits.value.base! }),
    query: writeState({ ...state.value, at: inBase(commits.value, state.value.at), old: '' })
  })

/** One more: a diff for two commits, a matrix for three */
function addCommit(hash: string) {
  const { base, target } = commits.value
  if (hash === base || hash === target) return
  const { at, ignoreCase } = state.value
  router.push(
    base
      ? matrixLink({ commits: [base, target, hash], ignoreCase }, at)
      : { path: inspectorPath({ base: target, target: hash }), query: route.query }
  )
}
</script>

<template>
  <div class="inspector">
    <NAlert v-if="manifestError || commitError" type="error" title="The inspector could not load">
      {{ manifestError || commitError }}
      <NButton v-if="manifestError" size="tiny" @click="reloadManifests">Retry</NButton>
    </NAlert>
    <template v-else>
      <InspectorHeader
        :base="details?.base ?? null"
        :target="details?.target ?? null"
        :branch="state.branch"
        :tab="entry?.title"
        @remove-comparison="removeComparison"
        @add-commit="addCommit"
      />

      <NSpin v-if="!manifests.catalog" class="loading" size="large" />
      <div v-else class="body">
        <NTabs :value="tabName(place.rel)" type="line" @update:value="openTab">
          <NTab
            v-for="{ rel, title } in tabs"
            :key="tabName(rel)"
            :name="tabName(rel)"
            :tab="title"
          />
          <template #suffix>
            <span v-if="loadingEntryPoints || opening !== null" class="sources-status">
              <NSpin :size="14" /> Looking for resources…
            </span>
            <span v-else-if="entryPointsError || openingError" class="sources-status">
              The resources of this commit could not be listed.
              <NButton size="tiny" @click="retryEntryPoints">Retry</NButton>
            </span>
          </template>
        </NTabs>

        <label v-if="place.source !== null && sourceOptions.length > 0" class="source">
          From
          <NSelect
            :value="place.source"
            :options="sourceOptions"
            :loading="loadingSources"
            filterable
            size="small"
            @update:value="openSource"
          />
          <span v-if="sourcesError" class="sources-status">
            The other files could not be listed.
            <NButton size="tiny" @click="reloadSources">Retry</NButton>
          </span>
        </label>

        <NAlert v-if="!entry || !renderer" type="warning" title="Unknown resource">
          The database does not describe the resource of this link.
        </NAlert>
        <div v-else class="content">
          <component
            :is="renderer.component"
            :key="`${commits.base} ${commits.target} ${place.base}`"
            class="renderer"
            :catalog="manifests.catalog"
            :commits="commits"
            :entry="entry"
            :renderer="renderer"
          />
          <NodeDetails
            v-if="described"
            :catalog="manifests.catalog"
            :commits="commits"
            :selector="described"
            :kind="selected ? state.kind : ''"
            :closable="!!selected"
            :branch="state.branch"
            :ignore-case="state.ignoreCase"
            :format-prop="renderer.formatProp"
          />
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.inspector {
  min-height: 100vh;
  background: #f3f4f6;
}

.loading {
  display: flex;
  padding: 80px;
}

.body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 1400px;
  margin: 0 auto;
  padding: 24px;
}

.sources-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #0369a1;
}

.source {
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 600;
  color: #374151;
}

.content {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.renderer {
  flex: 1;
  min-width: 0;
}

@media (max-width: 1000px) {
  .body {
    padding: 16px;
  }

  .content {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
