<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import { NAlert, NButton, NEmpty, NModal, NSpin, NTag } from 'naive-ui'
import { useRouter } from 'vue-router'
import { inspectorPath, useInspectorRoute, writeState } from '@/composables/useInspectorRoute'
import { useAsync } from '@/composables/useAsync'
import { CommitHistoryDirection, HistoryDocument, type HistoryQuery } from '@/graphql-types'
import { reveal } from '@/renderers'
import { query } from '@/resources/api'
import type { Catalog } from '@/resources/catalog'
import { summarize, type PropFormatter } from '@/resources/format'
import { describeSelector, parseSelector } from '@/resources/selector'
import { CHANGE_STYLES } from '@/utils/changeStatus'

/** The commits where the selected item changed. */
const props = defineProps<{ catalog: Catalog; formatProp?: PropFormatter }>()
const router = useRouter()
const { state, commits, selected, change } = useInspectorRoute()

type Change = HistoryQuery['history']['items'][number]

const PAGE = 100
const question = computed(() => {
  const { history, kind, branch } = state.value
  return history && selected.value
    ? { selector: selected.value, kind, startRef: branch || commits.value.target }
    : null
})

async function fetchPage(asked: NonNullable<typeof question.value>, after: string | null) {
  const { selector, kind, startRef } = asked
  const { history } = await query(HistoryDocument, {
    selector,
    kind: kind || null,
    range: { startRef, direction: CommitHistoryDirection.Backward },
    first: PAGE,
    after
  })
  return history
}

const { data, error, loading, reload } = useAsync(
  () => question.value,
  (asked) => fetchPage(asked, null)
)

const more = shallowRef<{ items: Change[]; next?: string | null } | null>(null)
watch(data, () => (more.value = null))
const changes = computed(() => [...(data.value?.items ?? []), ...(more.value?.items ?? [])])
const next = computed(() => (more.value ?? data.value)?.next ?? null)

async function loadMore() {
  const first = data.value
  const page = await fetchPage(question.value!, next.value)
  // The modal may show something else by now
  if (first !== data.value) return
  more.value = { items: [...(more.value?.items ?? []), ...page.items], next: page.next }
}

function compare({ previousCommit, commit }: Change) {
  if (!previousCommit) return
  const { selector } = question.value!
  const entry = props.catalog.entry(parseSelector(selector).rel)!
  router.push({
    path: inspectorPath({ base: previousCommit.hash, target: commit.hash }),
    query: writeState({
      branch: state.value.branch,
      kind: state.value.kind,
      ...reveal(entry, selector)
    })
  })
}
</script>

<template>
  <NModal
    :show="question !== null"
    preset="card"
    :title="selected ? `History of ${describeSelector(selected)}` : ''"
    class="history-modal"
    :style="{ width: '800px', maxWidth: '95vw' }"
    @update:show="change({ history: false })"
  >
    <template #header-extra>
      <NTag v-if="state.kind" size="small" :bordered="false" type="info">{{ state.kind }}</NTag>
    </template>

    <NAlert v-if="error" type="error" title="The history could not be loaded">
      {{ error }} <NButton size="tiny" @click="reload">Retry</NButton>
    </NAlert>
    <NSpin v-else-if="loading" class="loading" />
    <NEmpty v-else-if="changes.length === 0" description="It never changed" />
    <ol v-else class="timeline">
      <li v-for="item in changes" :key="item.commit.hash">
        <button class="change" :disabled="!item.previousCommit" @click="compare(item)">
          <span class="change-header">
            <strong>{{ item.commit.name }}</strong>
            <span
              class="status"
              :style="{
                background: CHANGE_STYLES[item.status].background,
                color: CHANGE_STYLES[item.status].color
              }"
              >{{ CHANGE_STYLES[item.status].label }}</span
            >
          </span>
          <span class="from">
            {{ item.previousCommit ? `from ${item.previousCommit.name}` : 'first commit known' }}
          </span>
          <code>{{ summarize(catalog, item.before ?? null, item.after ?? null, formatProp) }}</code>
        </button>
      </li>
    </ol>

    <template #footer>
      <div class="footer">
        <span v-if="data"
          >{{ changes.length }}{{ next ? '+' : '' }} change{{
            changes.length === 1 ? '' : 's'
          }}</span
        >
        <NButton v-if="next" size="small" @click="loadMore">Load more</NButton>
        <span>{{ state.branch ? `branch: ${state.branch}` : 'up to this commit' }}</span>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
.loading {
  display: flex;
  padding: 40px;
}

.timeline {
  max-height: 65vh;
  margin: 0;
  padding: 0 4px;
  overflow-y: auto;
  list-style: none;
}

.change {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  margin-bottom: 12px;
  padding: 10px 14px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.change:disabled {
  color: inherit;
  cursor: default;
}

.change:enabled:hover {
  border-color: #4a6fa5;
}

.change-header {
  display: flex;
  justify-content: space-between;
}

.status {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
}

.from {
  font-size: 12px;
  color: #666;
}

code {
  font-size: 12px;
  overflow-wrap: anywhere;
}

.footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  color: #666;
}
</style>
