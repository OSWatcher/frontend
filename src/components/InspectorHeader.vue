<script setup lang="ts">
import { ref } from 'vue'
import { NBreadcrumb, NBreadcrumbItem, NButton, NCard, NIcon } from 'naive-ui'
import {
  CloseOutline,
  FileTrayFullOutline,
  FolderOutline,
  GitBranchOutline,
  GitCompareOutline,
  HomeOutline,
  AddOutline
} from '@vicons/ionicons5'
import CommitPicker from './CommitPicker.vue'

interface Commit {
  hash: string
  name: string
}

/** `base` is null when there is only one commit. Both are null while they load. */
defineProps<{ base: Commit | null; target: Commit | null; branch: string; tab?: string }>()
const emit = defineEmits<{ removeComparison: []; addCommit: [hash: string] }>()
const isPicking = ref(false)
</script>

<template>
  <div class="inspector-header">
    <NBreadcrumb>
      <NBreadcrumbItem @click="$router.push({ path: '/', query: branch ? { branch } : {} })">
        <NIcon :size="16" :component="HomeOutline" />Home
      </NBreadcrumbItem>
      <NBreadcrumbItem v-if="branch" :clickable="false">
        <NIcon :size="16" :component="GitBranchOutline" />{{ branch }}
      </NBreadcrumbItem>
      <NBreadcrumbItem :clickable="false">
        <NIcon :size="16" :component="FileTrayFullOutline" />{{ base ? 'Comparison' : 'Snapshot' }}
      </NBreadcrumbItem>
      <NBreadcrumbItem v-if="tab" :clickable="false">
        <NIcon :size="16" :component="FolderOutline" />{{ tab }}
      </NBreadcrumbItem>
    </NBreadcrumb>

    <div v-if="target" class="commits-row">
      <template v-if="base">
        <NCard size="small" class="commit-card">
          <div class="commit-details">
            <span class="commit-label">Base</span>
            <span class="commit-name">{{ base.name }}</span>
            <span class="commit-hash">{{ base.hash.slice(0, 7) }}</span>
          </div>
        </NCard>
        <div class="vs-indicator"><NIcon :size="24" :component="GitCompareOutline" />vs</div>
      </template>
      <NCard size="small" class="commit-card">
        <div class="commit-details">
          <span v-if="base" class="commit-label">Diffee</span>
          <span class="commit-name">{{ target.name }}</span>
          <span class="commit-hash">{{ target.hash.slice(0, 7) }}</span>
        </div>
        <NButton
          v-if="base"
          text
          size="small"
          class="remove-button"
          aria-label="Stop comparing"
          @click="emit('removeComparison')"
        >
          <template #icon><NIcon :component="CloseOutline" /></template>
        </NButton>
      </NCard>
      <NButton @click="isPicking = true">
        <template #icon><NIcon :component="AddOutline" /></template>
        {{ base ? 'Add a commit' : 'Compare with' }}
      </NButton>
      <CommitPicker
        v-model:show="isPicking"
        :branch="branch"
        @pick="(hash: string) => emit('addCommit', hash)"
      />
    </div>
  </div>
</template>

<style scoped>
.inspector-header {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px 24px;
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
}
.commit-card {
  flex: 1;
  position: relative;
  max-width: 500px;
}
.commit-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.commit-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  color: #6b7280;
}
.commit-name {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
}
.commit-hash {
  font-size: 12px;
  font-family: monospace;
  color: #9ca3af;
}
.commits-row {
  display: flex;
  align-items: center;
  gap: 16px;
}
.vs-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: #6b7280;
  font-weight: 600;
  font-size: 12px;
}
.remove-button {
  position: absolute;
  top: 8px;
  right: 8px;
}
</style>
