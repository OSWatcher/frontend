<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { NAlert, NButton, NSpin } from 'naive-ui'
import ReferenceList from '@/components/ReferenceList.vue'
import SpanBar from '@/components/SpanBar.vue'
import TimelineAxis from '@/components/TimelineAxis.vue'
import { useAsync } from '@/composables/useAsync'
import {
  columnsOf,
  inspectLink,
  matrixLink,
  provenanceLink,
  useSpanRoute
} from '@/composables/useSpanRoute'
import { ChangeStatus, MatrixDocument } from '@/graphql-types'
import { rendererOf, reveal } from '@/renderers'
import { query } from '@/resources/api'
import { describeProps, shortHash, summarize } from '@/resources/format'
import {
  ABSENT,
  UNKNOWN,
  lifeOf,
  toLine,
  versionColor,
  versionLabel,
  type Moment
} from '@/resources/matrix'
import { describeSelector, parseSelector } from '@/resources/selector'
import { useManifestStore } from '@/stores/manifests'
import { CHANGE_STYLES } from '@/utils/changeStatus'

/** The whole life of one item: where it is, and what it becomes. */
const manifests = useManifestStore()
const { state } = useSpanRoute()
const { error: manifestError } = useAsync(() => true, manifests.load)

const entry = computed(() => manifests.catalog?.entry(parseSelector(state.value.at).rel))
const formatProp = computed(() => entry.value && rendererOf(entry.value).formatProp)

const { data, error, loading, reload } = useAsync(
  () => {
    const { branch, commits, ignoreCase, at, kind } = state.value
    if (!manifests.catalog || (!branch && commits.length === 0)) return null
    const withReferences = manifests.catalog.isReferred(entry.value?.kinds ?? [])
    return { branch, commits, ignoreCase, at, kind, withReferences }
  },
  async ({ at, kind, withReferences, ...span }) => {
    const { matrix } = await query(MatrixDocument, {
      ...columnsOf(span),
      rows: [{ selector: at, kind: kind || null }],
      ignoreCase: span.ignoreCase,
      withProps: true,
      withReferences,
      withPlaces: true,
      first: 1
    })
    const line = toLine(matrix.rows[0])
    return { columns: matrix.commits, line, life: lifeOf(line.cells) }
  }
)

const labels = computed(() => {
  const { catalog } = manifests
  if (!data.value || !catalog) return []
  const { line } = data.value
  return line.cells.map((cell) =>
    cell >= 0 ? versionLabel(catalog, line, cell, formatProp.value) : ''
  )
})
const isChange = ({ status }: Moment) => status !== null && status !== ChangeStatus.Unchanged
const changeCount = computed(() => data.value?.life.filter(isChange).length ?? 0)

/** Newest first, like the history of a branch */
const moments = computed(() => [...(data.value?.life ?? [])].reverse())

const versionAt = (column: number | null) =>
  column === null ? null : data.value!.line.versions[data.value!.line.cells[column]] ?? null
const stateOf = ({ cell, status }: Moment) =>
  cell === UNKNOWN
    ? 'Not analyzed'
    : status === null
      ? 'Not there'
      : cell === ABSENT || status !== ChangeStatus.Unchanged
        ? CHANGE_STYLES[status].label
        : 'Same'
const whatChanged = ({ column, previous }: Moment) => {
  const [before, after] = [versionAt(previous), versionAt(column)]
  // Only what is next to it changed
  if (before && before.hash === after?.hash) return ''
  return summarize(manifests.catalog!, before, after, formatProp.value)
}
/** What tells the others that are there from it */
const whatElse = ({ column }: Moment) => {
  const version = versionAt(column)
  return (version?.others ?? []).map((other) => {
    const props = Object.entries(other.props).filter(
      ([name, value]) => value !== version!.props[name]
    )
    return (
      describeProps(
        manifests.catalog!,
        null,
        { ...other, props: Object.fromEntries(props) },
        formatProp.value
      ) || shortHash(other.hash)
    )
  })
}

/** Where it is in a commit: the name of its file can change */
const placeAt = (column: number) => data.value!.line.places[column] ?? state.value.at

const inspect = (column: number, base: number | null = null) => {
  const { branch, ignoreCase, kind } = state.value
  const hashOf = (i: number) => data.value!.columns[i].hash
  const place = placeAt(column)
  const old = base === null ? null : parseSelector(placeAt(base)).source
  return inspectLink(
    hashOf(column),
    {
      branch,
      ignoreCase,
      kind,
      ...reveal(entry.value!, place),
      old: old && old !== parseSelector(place).source ? old : ''
    },
    base === null ? null : hashOf(base)
  )
}

const latest = computed(() => {
  const column = data.value?.line.cells.findLastIndex((cell) => cell >= 0) ?? -1
  return column < 0 ? null : { ...versionAt(column)!, at: placeAt(column) }
})
</script>

<template>
  <div class="timeline-view">
    <SpanBar title="Timeline" :commits="data?.columns ?? []" />
    <div class="body">
      <div class="title">
        <h2>{{ describeSelector(state.at) }}</h2>
        <template v-if="latest && manifests.catalog">
          <span class="kind">{{ latest.kind }}</span>
          <RouterLink
            v-if="manifests.catalog.isContainer(latest.kind)"
            :to="matrixLink(state, state.at)"
            >Heatmap of its content</RouterLink
          >
          <RouterLink :to="provenanceLink(latest, latest.at, state.branch)"
            >Where else is its last version?</RouterLink
          >
        </template>
      </div>
      <NAlert v-if="error || manifestError" type="error" title="The timeline could not be loaded">
        {{ error || manifestError }} <NButton size="tiny" @click="reload">Retry</NButton>
      </NAlert>
      <NAlert v-else-if="!state.branch && state.commits.length === 0" type="info">
        Choose a branch.
      </NAlert>
      <NSpin v-else-if="loading || !manifests.catalog" class="loading" />
      <NAlert v-else-if="!entry" type="warning" title="Unknown resource">
        The database does not describe the resource of this link.
      </NAlert>
      <template v-else-if="data">
        <TimelineAxis
          class="card"
          :columns="data.columns"
          :moments="data.life"
          :labels="labels"
          :link-of="inspect"
        />
        <p class="legend">
          {{ changeCount }} change{{ changeCount === 1 ? '' : 's' }},
          {{ data.line.versions.length }} version{{ data.line.versions.length === 1 ? '' : 's' }} in
          {{ data.columns.length }} commits. ◆ a change, ● the same as before, ○ not there, ✕ not
          analyzed
        </p>
        <table class="card">
          <thead>
            <tr>
              <th>Date</th>
              <th>Commit</th>
              <th>State</th>
              <th>Values</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="moment in moments"
              :key="moment.column"
              :class="{ quiet: !isChange(moment) }"
            >
              <td>{{ data.columns[moment.column].date.slice(0, 10) }}</td>
              <td>
                <RouterLink :to="inspect(moment.column)">{{
                  data.columns[moment.column].name
                }}</RouterLink>
              </td>
              <td>
                <span
                  class="state"
                  :style="
                    isChange(moment) && {
                      background: CHANGE_STYLES[moment.status!].background,
                      color: CHANGE_STYLES[moment.status!].color
                    }
                  "
                  >{{ stateOf(moment) }}</span
                >
              </td>
              <td class="values">
                <i
                  v-if="moment.cell >= 0"
                  class="version"
                  :style="{ background: versionColor(moment.cell) }"
                />
                <template v-if="isChange(moment)">
                  {{ whatChanged(moment) }}
                  <div v-for="other in whatElse(moment)" :key="other" class="other">
                    also there: {{ other }}
                  </div>
                  <ReferenceList :references="versionAt(moment.column)?.references ?? []" />
                </template>
              </td>
              <td>
                <RouterLink
                  v-if="isChange(moment) && moment.previous !== null"
                  :to="inspect(moment.column, moment.previous)"
                  >Compare with {{ data.columns[moment.previous].name }}</RouterLink
                >
              </td>
            </tr>
          </tbody>
        </table>
      </template>
    </div>
  </div>
</template>

<style scoped>
.timeline-view {
  min-height: 100vh;
  background: #f3f4f6;
}

.body {
  max-width: 1400px;
  margin: 0 auto;
  padding: 16px 24px;
}

.title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 16px;
}

h2 {
  margin: 8px 0;
  font-size: 18px;
  overflow-wrap: anywhere;
}

a {
  color: #18794e;
}

.kind,
.legend {
  font-size: 13px;
  color: #4b5563;
}

.loading {
  display: flex;
  padding: 60px;
}

.card {
  width: 100%;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

table {
  border-spacing: 0;
  font-size: 13px;
}

th,
td {
  padding: 7px 12px;
  border-top: 1px solid #f3f4f6;
  text-align: left;
}

th {
  border: 0;
}

td:first-child {
  white-space: nowrap;
}

.quiet td {
  color: #6b7280;
}

.state {
  padding: 2px 8px;
  border-radius: 4px;
  white-space: nowrap;
}

.values {
  font-family: monospace;
  overflow-wrap: anywhere;
}

.other {
  color: #6b7280;
}

.version {
  display: inline-block;
  box-sizing: border-box;
  width: 14px;
  height: 14px;
  margin-right: 8px;
  vertical-align: -2px;
  border: 1px solid rgb(0 0 0 / 35%);
  border-radius: 4px;
}
</style>
