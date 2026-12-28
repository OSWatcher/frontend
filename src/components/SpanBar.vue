<script setup lang="ts">
import { computed, ref } from 'vue'
import { NBreadcrumb, NBreadcrumbItem, NButton, NIcon, NSelect, NSwitch, NTag } from 'naive-ui'
import { AddOutline } from '@vicons/ionicons5'
import { useAsync } from '@/composables/useAsync'
import { useSpanRoute } from '@/composables/useSpanRoute'
import { FetchBranchesDocument } from '@/graphql-types'
import { loadBranches, query } from '@/resources/api'
import { groupByBranch } from '@/resources/branches'
import type { Column } from '@/resources/matrix'
import CommitPicker from './CommitPicker.vue'

/** The top of the views over many commits: the commits they are about. */
const props = defineProps<{ title: string; commits: Column[] }>()
const { state, change } = useSpanRoute()

const isPicking = ref(false)
const { data: branches } = useAsync(
  () => true,
  async () => (await query(FetchBranchesDocument, {})).branches
)
const branchOptions = computed(() => {
  const names = branches.value?.map(({ name }) => name) ?? []
  const { branch } = state.value
  return [
    // A link without a branch has the hash of a commit instead
    ...(branch && !names.includes(branch)
      ? [{ label: `Up to ${branch.slice(0, 7)}`, value: branch }]
      : []),
    ...names.map((name) => ({ label: name, value: name }))
  ]
})

/** More tags of one branch than this are one */
const MAX_TAGS = 3
const { data: owners } = useAsync(() => state.value.commits.length > 0 || null, loadBranches)
/** What a tag stands for, and removes */
const tags = computed(() => {
  const one = ({ hash, name }: Column) => ({ label: name, hashes: [hash] })
  const groups = groupByBranch([...props.commits], (commit) => commit, owners.value ?? new Map())
  if (groups.length < 2) return props.commits.map(one)
  return groups.flatMap(({ branch, columns }) =>
    columns.length > MAX_TAGS
      ? { label: `${branch}: ${columns.length} commits`, hashes: columns.map(({ hash }) => hash) }
      : columns.map(one)
  )
})

/** A branch becomes the list of its commits, to which others can be added */
function add(hashes: string[]) {
  const { commits } = state.value
  const shown = commits.length > 0 ? commits : props.commits.map(({ hash }) => hash)
  change({ commits: [...new Set([...shown, ...hashes])] })
}
const remove = (hashes: string[]) =>
  change({ commits: state.value.commits.filter((hash) => !hashes.includes(hash)) })
</script>

<template>
  <header class="span-bar">
    <NBreadcrumb>
      <NBreadcrumbItem
        @click="$router.push({ path: '/', query: state.branch ? { branch: state.branch } : {} })"
        >Home</NBreadcrumbItem
      >
      <NBreadcrumbItem :clickable="false">{{ title }}</NBreadcrumbItem>
    </NBreadcrumb>
    <div class="commits">
      <template v-if="state.commits.length > 0">
        <NTag
          v-for="{ label, hashes } in tags"
          :key="hashes[0]"
          :closable="tags.length > 1"
          @close="remove(hashes)"
        >
          {{ label }}
        </NTag>
      </template>
      <label v-else class="branch">
        Branch
        <NSelect
          :value="state.branch || null"
          :options="branchOptions"
          placeholder="Choose a branch"
          filterable
          size="small"
          @update:value="(branch: string) => change({ branch })"
        />
      </label>
      <NButton size="small" :disabled="commits.length === 0" @click="isPicking = true">
        <template #icon><NIcon :component="AddOutline" /></template>
        Add commits
      </NButton>
      <CommitPicker v-model:show="isPicking" many :branch="state.branch" @pick="add" />
      <label class="case">
        <NSwitch
          size="small"
          :value="state.ignoreCase"
          @update:value="(ignoreCase: boolean) => change({ ignoreCase })"
        />
        Ignore case
      </label>
    </div>
  </header>
</template>

<style scoped>
.span-bar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 24px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
}

.commits,
.branch,
.case {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.branch :deep(.n-select) {
  width: 280px;
}

.case {
  margin-left: auto;
}
</style>
