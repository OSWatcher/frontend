<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { NAlert, NButton, NModal, NSelect } from 'naive-ui'
import { useAsync } from '@/composables/useAsync'
import {
  CommitHistoryDirection,
  FetchBranchesDocument,
  FetchCommitHistoryDocument
} from '@/graphql-types'
import { query } from '@/resources/api'

/** Chooses a commit of any branch, or with `many` all of them. */
const show = defineModel<boolean>('show', { required: true })
const props = defineProps<{ branch: string; many?: boolean }>()
const emit = defineEmits<{ pick: [hashes: string[]] }>()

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

function pick(hashes: string[]) {
  show.value = false
  emit('pick', hashes)
}
</script>

<template>
  <NModal
    v-model:show="show"
    preset="card"
    :title="many ? 'Add commits' : 'Add a commit'"
    :style="{ width: '440px' }"
  >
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
        @update:value="(hash: string) => pick([hash])"
      />
    </label>
    <NButton
      v-if="many"
      class="pick-all"
      :disabled="!commits?.length"
      @click="pick(commits!.map(({ hash }) => hash))"
      >Add the whole branch{{ commits ? ` (${commits.length})` : '' }}</NButton
    >
  </NModal>
</template>

<style scoped>
label {
  display: block;
  margin-bottom: 16px;
}
</style>
