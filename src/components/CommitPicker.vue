<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { NAlert, NModal, NSelect } from 'naive-ui'
import { useAsync } from '@/composables/useAsync'
import {
  CommitHistoryDirection,
  FetchBranchesDocument,
  FetchCommitHistoryDocument
} from '@/graphql-types'
import { query } from '@/resources/api'

/** Chooses a commit of any branch. */
const show = defineModel<boolean>('show', { required: true })
const props = defineProps<{ branch: string }>()
const emit = defineEmits<{ pick: [hash: string] }>()

const chosen = ref('')
watch(show, () => (chosen.value = props.branch))

const { data: branches, error: branchesError } = useAsync(
  () => show.value || null,
  async () => (await query(FetchBranchesDocument, {})).branches
)
const { data: commits, error: commitsError } = useAsync(
  () => branches.value?.find(({ name }) => name === chosen.value)?.tracks?.hash ?? null,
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
const commitOptions = computed(
  () => commits.value?.map(({ name, hash }) => ({ label: name, value: hash })) ?? []
)

function pick(hash: string) {
  show.value = false
  emit('pick', hash)
}
</script>

<template>
  <NModal v-model:show="show" preset="card" title="Add a commit" :style="{ width: '440px' }">
    <NAlert v-if="branchesError || commitsError" type="error">
      {{ branchesError || commitsError }}
    </NAlert>
    <label>
      Branch
      <NSelect
        v-model:value="chosen"
        class="pick-branch"
        :options="branchOptions"
        :loading="!branches"
        filterable
      />
    </label>
    <label>
      Commit
      <NSelect
        :value="null"
        class="pick-commit"
        :options="commitOptions"
        :disabled="!commits"
        placeholder="Choose a commit"
        filterable
        @update:value="pick"
      />
    </label>
  </NModal>
</template>

<style scoped>
label {
  display: block;
  margin-bottom: 16px;
}
</style>
