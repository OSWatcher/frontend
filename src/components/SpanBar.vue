<script setup lang="ts">
import { computed, ref } from 'vue'
import { NBreadcrumb, NBreadcrumbItem, NButton, NIcon, NSelect, NSwitch, NTag } from 'naive-ui'
import { AddOutline } from '@vicons/ionicons5'
import { useAsync } from '@/composables/useAsync'
import { useSpanRoute } from '@/composables/useSpanRoute'
import { FetchBranchesDocument } from '@/graphql-types'
import { query } from '@/resources/api'
import type { Column } from '@/resources/matrix'
import CommitPicker from './CommitPicker.vue'

/** The top of the views over many commits: the commits they are about. */
defineProps<{ title: string; commits: Column[] }>()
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

function add(hash: string) {
  const { commits } = state.value
  if (!commits.includes(hash)) change({ commits: [...commits, hash] })
}
const remove = (hash: string) =>
  change({ commits: state.value.commits.filter((other) => other !== hash) })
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
          v-for="{ hash, name } in commits"
          :key="hash"
          :closable="commits.length > 1"
          @close="remove(hash)"
        >
          {{ name }}
        </NTag>
        <NButton size="small" @click="isPicking = true">
          <template #icon><NIcon :component="AddOutline" /></template>
          Add a commit
        </NButton>
        <CommitPicker v-model:show="isPicking" :branch="state.branch" @pick="add" />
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
