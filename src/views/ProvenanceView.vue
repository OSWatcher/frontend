<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { NAlert, NBreadcrumb, NBreadcrumbItem, NButton, NEmpty, NSpin } from 'naive-ui'
import LifespanTable from '@/components/LifespanTable.vue'
import { useAsync } from '@/composables/useAsync'
import { text } from '@/composables/useInspectorRoute'
import { usePages } from '@/composables/usePages'
import { inspectLink, timelineLink } from '@/composables/useSpanRoute'
import { CommitGraphDocument, ProvenanceDocument, type ProvenanceQuery } from '@/graphql-types'
import { reveal } from '@/renderers'
import { query } from '@/resources/api'
import { branchOfCommits } from '@/resources/branches'
import { describeSelector, parseSelector } from '@/resources/selector'
import { useManifestStore } from '@/stores/manifests'

/**
 * Where else the exact same content is. The URL has its hash, and where it was seen (`at`).
 * Without a hash, it is about everything of this kind.
 */
type Occurrence = ProvenanceQuery['provenance']['items'][number]

const PAGE = 200
const route = useRoute()
const router = useRouter()
const manifests = useManifestStore()
const { error: manifestError } = useAsync(() => true, manifests.load)

const node = computed(() => ({ kind: text(route.query.kind), hash: text(route.query.hash) }))
const at = computed(() => text(route.query.at))
const branch = computed(() => text(route.query.branch))
const wanted = computed(() => Number(text(route.query.rows)) || PAGE)

const { pages, loading, error, count, next, reload } = usePages(
  () => (node.value.kind && node.value.hash ? node.value : null),
  async ({ kind, hash }, first, after) =>
    (await query(ProvenanceDocument, { kind, hash, first, after })).provenance,
  ({ items }) => items.length,
  () => wanted.value
)
const { data: owners, error: ownersError } = useAsync(
  () => node.value.hash || null,
  async () => branchOfCommits(await query(CommitGraphDocument, {}))
)

/** By branch, then by path: the same path is often in many commits */
const branches = computed(() => {
  if (!owners.value) return []
  const byBranch = new Map<string, Map<string, Occurrence['commit'][]>>()
  for (const { commit, selector } of pages.value.flatMap(({ items }) => items)) {
    const name = owners.value.get(commit.hash) ?? 'No branch'
    const paths = byBranch.get(name) ?? new Map<string, Occurrence['commit'][]>()
    byBranch.set(name, paths.set(selector, [...(paths.get(selector) ?? []), commit]))
  }
  return [...byBranch]
    .map(([name, paths]) => ({
      name,
      places: [...paths.values()].reduce((sum, commits) => sum + commits.length, 0),
      paths: [...paths]
        .map(([selector, commits]) => ({
          selector,
          commits: commits.sort((a, b) => a.date.localeCompare(b.date))
        }))
        .sort((a, b) => a.selector.localeCompare(b.selector))
    }))
    .sort((a, b) => b.places - a.places || a.name.localeCompare(b.name))
})

const inspect = (commit: string, selector: string, name: string) => {
  const entry = manifests.catalog!.entry(parseSelector(selector).rel)!
  const { kind } = node.value
  return inspectLink(commit, { branch: name, kind, ...reveal(entry, selector) })
}
const loadMore = () => router.replace({ query: { ...route.query, rows: count.value + PAGE } })
</script>

<template>
  <div class="provenance-view">
    <header>
      <NBreadcrumb>
        <NBreadcrumbItem @click="$router.push({ path: '/', query: branch ? { branch } : {} })"
          >Home</NBreadcrumbItem
        >
        <NBreadcrumbItem :clickable="false">Provenance</NBreadcrumbItem>
      </NBreadcrumb>
      <h2>{{ node.hash ? 'Everywhere this exact content is' : `Every ${node.kind}` }}</h2>
      <p v-if="node.hash">
        <template v-if="at">Seen as {{ describeSelector(at) }}. </template>
        {{ node.kind }} <code>{{ node.hash }}</code>
      </p>
    </header>
    <template v-if="!node.hash">
      <NAlert v-if="manifestError" type="error">{{ manifestError }}</NAlert>
      <LifespanTable v-if="manifests.catalog" :catalog="manifests.catalog" :kind="node.kind" />
    </template>
    <div v-else class="body">
      <NAlert
        v-if="error || ownersError || manifestError"
        type="error"
        title="The places could not be listed"
      >
        {{ error || ownersError || manifestError }}
        <NButton size="tiny" @click="reload">Retry</NButton>
      </NAlert>
      <template v-if="manifests.catalog">
        <section v-for="group in branches" :key="group.name">
          <h3>
            {{ group.name }}
            <small
              >{{ group.places }} place{{ group.places === 1 ? '' : 's'
              }}{{ next ? ' so far' : '' }}</small
            >
          </h3>
          <div v-for="{ selector, commits } in group.paths" :key="selector" class="place">
            <RouterLink
              class="path"
              title="Timeline"
              :to="timelineLink({ branch: group.name }, selector, node.kind)"
              >{{ describeSelector(selector) }}</RouterLink
            >
            <RouterLink
              v-for="{ hash, name } in commits"
              :key="hash"
              class="commit"
              :to="inspect(hash, selector, group.name)"
              >{{ name }}</RouterLink
            >
          </div>
        </section>
      </template>
      <NEmpty v-if="!loading && !error && count === 0" description="It is nowhere" />
      <div class="footer">
        <NSpin v-if="loading || !owners" :size="16" />
        <template v-else-if="count > 0">
          {{ next ? 'First' : 'All' }} {{ count.toLocaleString('en') }} places
          <NButton v-if="next" size="small" @click="loadMore">Load {{ PAGE }} more</NButton>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.provenance-view {
  min-height: 100vh;
  background: #f3f4f6;
}

header {
  padding: 16px 24px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
}

h2 {
  margin: 12px 0 4px;
  font-size: 18px;
}

p {
  margin: 0;
  font-size: 13px;
  color: #4b5563;
  overflow-wrap: anywhere;
}

.body {
  max-width: 1400px;
  margin: 0 auto;
  padding: 16px 24px;
}

section {
  margin-bottom: 16px;
  padding: 12px 16px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

h3 {
  margin: 0 0 8px;
  font-size: 15px;
}

small {
  font-weight: 400;
  color: #6b7280;
}

.place {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 6px;
  padding: 6px 0;
  border-top: 1px solid #f3f4f6;
}

.path {
  flex: 1 0 100%;
  font-family: monospace;
  font-size: 13px;
  color: #111827;
  overflow-wrap: anywhere;
}

.commit {
  padding: 1px 8px;
  background: #f3f4f6;
  border-radius: 4px;
  font-size: 12px;
  color: #18794e;
  text-decoration: none;
}

.commit:hover {
  text-decoration: underline;
}

.footer {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #4b5563;
}
</style>
