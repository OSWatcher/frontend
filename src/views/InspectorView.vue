<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { NAlert, NButton, NSelect, NSpin, NTab, NTabs } from 'naive-ui'
import InspectorHeader from '@/components/InspectorHeader.vue'
import NodeDetails from '@/components/NodeDetails.vue'
import { useAsync } from '@/composables/useAsync'
import { inspectorPath, useInspectorRoute } from '@/composables/useInspectorRoute'
import { matrixLink } from '@/composables/useSpanRoute'
import { FetchCommitDocument } from '@/graphql-types'
import { rendererOf } from '@/renderers'
import { listSources, query, type Source } from '@/resources/api'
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

const { data: details, error: commitError } = useAsync(
  () => commits.value,
  async ({ base, target }) => {
    const [before, after] = await Promise.all([
      base ? fetchCommit(base) : null,
      fetchCommit(target)
    ])
    return { base: before, target: after }
  }
)

const {
  data: sources,
  error: sourcesError,
  loading: loadingSources,
  reload: reloadSources
} = useAsync(() => commits.value, listSources)

const place = computed(() => parseSelector(state.value.at))
const entry = computed(() => manifests.catalog?.entry(place.value.rel))
const renderer = computed(() => entry.value && rendererOf(entry.value))

const tabs = computed(() =>
  (manifests.catalog?.entries ?? []).filter(
    ({ rel, display }) =>
      display &&
      (rel === null ||
        rel === place.value.rel ||
        sources.value?.some((source) => source.rel === rel))
  )
)
const tabName = (rel: string | null) => rel ?? ''

const sourcesOfTab = computed(
  () => sources.value?.filter(({ rel }) => rel === place.value.rel) ?? []
)

const selectorOf = (source: Source) => {
  const attached = manifests.catalog!.entry(source.rel)!
  return sourceSelector(source, rendererOf(attached))
}

function openTab(name: string) {
  const source = name ? defaultSource(sources.value ?? [], name) : undefined
  browse(source ? selectorOf(source) : '/')
}

const sourceOptions = computed(() =>
  sourcesOfTab.value.map(({ path, before, after }) => {
    const change = !commits.value.base
      ? ''
      : !before
        ? ' (added)'
        : !after
          ? ' (removed)'
          : before.hash === after.hash
            ? ' (unchanged)'
            : ''
    return { label: describeSelector(path) + change, value: path }
  })
)

function openSource(path: string) {
  browse(selectorOf(sourcesOfTab.value.find((source) => source.path === path)!))
}

const removeComparison = () =>
  router.push({
    path: inspectorPath({ base: null, target: commits.value.base! }),
    query: route.query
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
            <span v-if="loadingSources" class="sources-status">
              <NSpin :size="14" /> Looking for resources…
            </span>
            <span v-else-if="sourcesError" class="sources-status">
              The resources of this commit could not be listed.
              <NButton size="tiny" @click="reloadSources">Retry</NButton>
            </span>
          </template>
        </NTabs>

        <label v-if="place.source !== null && sourceOptions.length > 0" class="source">
          From
          <NSelect
            :value="place.source"
            :options="sourceOptions"
            filterable
            size="small"
            @update:value="openSource"
          />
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
            v-if="selected"
            :catalog="manifests.catalog"
            :commits="commits"
            :selector="selected"
            :kind="state.kind"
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
