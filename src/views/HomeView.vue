<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import { NAlert, NButton, NIcon, NSelect, NSpin, NTag } from 'naive-ui'
import { ArchiveOutline, GitBranchOutline, GitCompareOutline } from '@vicons/ionicons5'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import CommitGraph from '@/components/CommitGraph.vue'
import { useAsync } from '@/composables/useAsync'
import { texts } from '@/composables/useInspectorRoute'
import { censusLink, inspectLink, matrixLink } from '@/composables/useSpanRoute'
import {
  CommitHistoryDirection,
  FetchBranchesDocument,
  FetchCommitDocument,
  FetchCommitHistoryDocument
} from '@/graphql-types'
import { query } from '@/resources/api'

const route = useRoute()
const router = useRouter()

const { data: branches, error: branchesError } = useAsync(
  () => true,
  async () => (await query(FetchBranchesDocument, {})).branches
)
const selectedBranch = computed(() => (route.query.branch as string | undefined) ?? '')

function selectBranch(branch: string, replace = false) {
  router[replace ? 'replace' : 'push']({ query: { ...route.query, branch } })
}

// The search reads the branch from the URL too
watch(
  () => route.name === 'home' && !selectedBranch.value && branches.value?.[0],
  (first) => first && selectBranch(first.name, true),
  { immediate: true }
)

const {
  data: commits,
  error: commitsError,
  loading
} = useAsync(
  () => branches.value?.find(({ name }) => name === selectedBranch.value)?.tracks?.hash ?? null,
  async (commitHash) =>
    (
      await query(FetchCommitHistoryDocument, {
        commitHash,
        direction: CommitHistoryDirection.Backward
      })
    ).fetchCommitHistory
)

const branchOptions = computed(
  () => branches.value?.map(({ name }) => ({ label: name, value: name })) ?? []
)

/** The commits to compare, from any branch, in the order they were chosen */
const selected = computed(() => texts(route.query.commit))

function toggle(hash: string) {
  const commit = selected.value.includes(hash)
    ? selected.value.filter((other) => other !== hash)
    : [...selected.value, hash]
  router.push({ query: { ...route.query, commit } })
}

/** The URL only has hashes, and a commit may be in a branch that is not shown */
const names = shallowRef(new Map<string, string>())
watch(
  selected,
  (hashes) =>
    hashes
      .filter((hash) => !names.value.has(hash))
      .forEach(async (hash) => {
        try {
          const [commit] = (await query(FetchCommitDocument, { hash })).commits
          if (commit) names.value = new Map(names.value).set(hash, commit.name)
        } catch (error) {
          console.error('The name of a commit could not be loaded:', error)
        }
      }),
  { immediate: true }
)

/** Two commits have a diff. More are the columns of a matrix, which two can be too */
const comparison = computed(() => {
  const commits = selected.value
  if (commits.length < 2) return null
  const matrix = matrixLink({ commits }, '/')
  return commits.length === 2
    ? { main: inspectLink(commits[1], { branch: selectedBranch.value }, commits[0]), matrix }
    : { main: matrix }
})
</script>

<template>
  <main class="home-container">
    <NAlert v-if="branchesError || commitsError" type="warning" title="Maintenance Mode">
      The backend is currently unavailable.
    </NAlert>

    <div v-else class="content">
      <div class="header">
        <label class="branch">
          <NIcon :component="GitBranchOutline" :size="24" />
          <NSelect
            :value="selectedBranch || null"
            :options="branchOptions"
            :loading="!branches"
            :input-props="{ 'aria-label': 'Branch' }"
            placeholder="Branch"
            size="large"
            filterable
            @update:value="(branch: string) => selectBranch(branch)"
          />
        </label>
        <nav v-if="selectedBranch" aria-label="The whole branch">
          <RouterLink :to="matrixLink({ branch: selectedBranch }, '/')">Heatmap</RouterLink>
          <RouterLink :to="censusLink({ branch: selectedBranch }, '/')">Census</RouterLink>
        </nav>

        <div class="selection">
          <span v-if="!comparison" class="hint-text">
            Point at a commit to view it. Select 2 to see their diff, or more to see them side by
            side
          </span>
          <NTag v-for="hash in selected" :key="hash" closable @close="toggle(hash)">
            {{ names.get(hash) ?? hash.slice(0, 7) }}
          </NTag>
          <NButton v-if="comparison?.matrix" @click="router.push(comparison.matrix)">
            Side by side
          </NButton>
          <NButton v-if="comparison" type="success" @click="router.push(comparison.main)">
            <template #icon><NIcon :component="GitCompareOutline" /></template>
            Compare {{ selected.length }} commits
          </NButton>
        </div>
      </div>

      <div v-if="!branches || loading" class="loading-container">
        <NSpin size="large" />
        <p class="loading-text">Loading commits...</p>
      </div>
      <CommitGraph
        v-else-if="commits?.length"
        :key="selectedBranch"
        :commits="commits"
        :branch="selectedBranch"
        :selected="selected"
        @toggle="toggle"
      />
      <div v-else class="empty-state">
        <NIcon :component="ArchiveOutline" :size="48" />
        <p>No commits found for this branch.</p>
      </div>
    </div>
  </main>
</template>

<style scoped>
.home-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 24px;
  min-height: 100%;
}

.content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.branch {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 340px;
}

nav {
  display: flex;
  gap: 16px;
}

nav a {
  color: #18794e;
}

.selection {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
}

.hint-text {
  font-size: 13px;
  color: #999;
}

.loading-container,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  gap: 16px;
  color: #666;
}

.loading-text,
.empty-state p {
  margin: 0;
}
</style>
