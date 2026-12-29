<script setup lang="ts">
import { computed, onUnmounted, ref, shallowRef, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import {
  NAlert,
  NBreadcrumb,
  NBreadcrumbItem,
  NButton,
  NEmpty,
  NInput,
  NRadioButton,
  NRadioGroup,
  NSelect,
  NSpin
} from 'naive-ui'
import { FolderOpenOutline } from '@vicons/ionicons5'
import IconLink from '@/components/IconLink.vue'
import MatrixGrid from '@/components/MatrixGrid.vue'
import SpanBar from '@/components/SpanBar.vue'
import { useAsync } from '@/composables/useAsync'
import { useDebounced } from '@/composables/useDebounced'
import { usePages } from '@/composables/usePages'
import {
  censusLink,
  columnsOf,
  inspectLink,
  matrixLink,
  timelineLink,
  useSpanRoute
} from '@/composables/useSpanRoute'
import { MatrixDocument, MatrixSet, ResolveDocument } from '@/graphql-types'
import { rendererOf, reveal } from '@/renderers'
import { query } from '@/resources/api'
import {
  ABSENT,
  UNKNOWN,
  describeVersion,
  sortLines,
  toLine,
  versionLabel,
  type Line,
  type Sort
} from '@/resources/matrix'
import { collection, describeSelector, parentSelector, parseSelector } from '@/resources/selector'
import { trailOf } from '@/resources/trail'
import { useManifestStore } from '@/stores/manifests'

/** The children of a container (rows) in many commits (columns). */
const router = useRouter()
const manifests = useManifestStore()
const { state, change } = useSpanRoute()
const { error: manifestError } = useAsync(() => true, manifests.load)

const place = computed(() => parseSelector(state.value.at))
const entry = computed(() => manifests.catalog?.entry(place.value.rel))
const formatProp = computed(() => entry.value && rendererOf(entry.value).formatProp)
const title = computed(() => (state.value.commits.length > 0 ? 'Comparison' : 'Heatmap'))

// ===================================================================
// DATA
// ===================================================================

const PAGE = 500
/** Only the order of the API can be read page by page */
const wanted = ref(PAGE)

const { pages, loading, error, count, next, reload } = usePages(
  () => {
    const { branch, commits, ignoreCase, at, filter, set } = state.value
    const { catalog } = manifests
    if (!catalog || !entry.value || (!branch && commits.length === 0)) return null
    const withProps = catalog.propsOf(catalog.kindsBelow(entry.value)).length > 0
    return { branch, commits, ignoreCase, at, filter, set, withProps }
  },
  async ({ at, filter, set, withProps, ...span }, first, after) => {
    const variables = {
      ...columnsOf(span),
      childrenOf: at,
      nameContains: filter || null,
      ignoreCase: span.ignoreCase,
      set,
      withProps,
      // In a file, whose name can change from one commit to the next
      withPlaces: parseSelector(at).source !== null,
      first,
      after
    }
    // Too large to be worth keeping twice
    const { matrix } = await query(MatrixDocument, variables, { cache: false })
    return { ...matrix, rows: matrix.rows.map(toLine) }
  },
  ({ rows }) => rows.length,
  () => (state.value.sort === 'name' ? wanted.value : Infinity)
)
watch(
  () => state.value.at,
  () => (wanted.value = PAGE)
)

const summary = computed(() => pages.value[0])
const columns = computed(() => summary.value?.commits ?? [])
const lines = computed(() => {
  const { sort } = state.value
  // Half of the rows cannot be sorted
  if (sort !== 'name' && next.value) return []
  return sortLines(
    pages.value.flatMap(({ rows }) => rows),
    sort
  )
})
const sets = computed(() => {
  if (!summary.value) return []
  const { rowCount, stableCount, commonCount, uniqueCount } = summary.value
  return [
    { value: '', label: 'All', count: rowCount, title: 'Every row' },
    {
      value: MatrixSet.Stable,
      label: 'Stable',
      count: stableCount,
      title: 'The same in every commit'
    },
    {
      value: MatrixSet.Common,
      label: 'Common',
      count: commonCount,
      title: 'In every commit, the same or not'
    },
    { value: MatrixSet.Unique, label: 'Unique', count: uniqueCount, title: 'In one commit only' }
  ]
})

// ===================================================================
// FORM
// ===================================================================

const SORTS: { value: Sort; label: string }[] = [
  { value: 'name', label: 'By name' },
  { value: 'churn', label: 'Most versions first' },
  { value: 'first', label: 'By first appearance' }
]
const filter = useDebounced(
  () => state.value.filter,
  // One step back removes the filter, however many keys it took
  (filter) => change({ filter }, { replace: !!state.value.filter })
)

// ===================================================================
// ROWS
// ===================================================================

const isContainer = ({ versions }: Line) =>
  versions.some(({ kind }) => manifests.catalog!.isContainer(kind))
const below = (at: string) =>
  matrixLink(state.value, at, { branch: state.value.branch, sort: state.value.sort })

/** What is attached to the files on screen, by any of their versions */
const attached = shallowRef(new Map<string, string[]>())
let looking: ReturnType<typeof setTimeout> | undefined
onUnmounted(() => clearTimeout(looking))

/** Once the scrolling stops, as there can be thousands of files. */
function lookForAttached(visible: Line[]) {
  clearTimeout(looking)
  const unknown = visible.filter(
    ({ selector, versions }) =>
      !attached.value.has(selector) &&
      versions.some(({ kind }) =>
        manifests.catalog!.entries.some(({ from }) => from.includes(kind))
      )
  )
  if (unknown.length === 0) return
  looking = setTimeout(async () => {
    const targets = unknown.flatMap(({ selector, versions, cells }) =>
      versions.map((_, i) => ({ commit: columns.value[cells.indexOf(i)].hash, selector }))
    )
    const { ignoreCase } = state.value
    try {
      const { resolve } = await query(ResolveDocument, { targets, ignoreCase })
      const found = new Map(attached.value)
      targets.forEach(({ selector }, i) => {
        const rels = resolve[i].node?.entryPoints ?? []
        found.set(selector, [...new Set([...(found.get(selector) ?? []), ...rels])])
      })
      attached.value = found
    } catch (err) {
      console.error('The resources of the files could not be listed:', err)
    }
  }, 200)
}

const attachedTo = ({ selector }: Line) =>
  (attached.value.get(selector) ?? []).flatMap((rel) => {
    const { title, display } = manifests.catalog!.entry(rel) ?? {}
    return display ? [{ title: title!, to: below(collection(selector, rel)) }] : []
  })

function openCell({ selector, places }: Line, column: number) {
  const { branch, ignoreCase } = state.value
  const found = reveal(entry.value!, places[column] ?? selector)
  router.push(inspectLink(columns.value[column].hash, { branch, ignoreCase, ...found }))
}

function openColumn(column: number) {
  const { branch, ignoreCase } = state.value
  const moved = lines.value.find(({ places }) => places[column])?.places[column]
  const at = moved ? parentSelector(moved) : state.value.at
  // Some renderers only list the items of the file: there, a container is an item to show
  const isPlace = rendererOf(entry.value!).expand === 'inline' || place.value.names.length === 0
  const shown = isPlace ? { at } : reveal(entry.value!, at)
  router.push(inspectLink(columns.value[column].hash, { branch, ignoreCase, ...shown }))
}

const labelOf = (line: Line, version: number, room?: number) =>
  versionLabel(manifests.catalog!, line, version, formatProp.value, room)

function explain({ versions, cells }: Line, column: number): string[] {
  const cell = cells[column]
  if (cell === ABSENT) return ['Not there']
  if (cell === UNKNOWN) return ['The file is there, but was not analyzed']
  return [
    ...describeVersion(manifests.catalog!, versions[cell], formatProp.value),
    `Version ${cell + 1} of ${versions.length}`
  ]
}

const emptyReason = computed(() => {
  if (summary.value?.containerIn === 0) {
    return `${describeSelector(state.value.at)} is in none of these commits, or was not analyzed`
  }
  return state.value.filter || state.value.set ? 'No row matches' : 'This is empty'
})
</script>

<template>
  <div class="matrix-view">
    <SpanBar :title="title" :commits="columns" />
    <NAlert v-if="manifestError" type="error">{{ manifestError }}</NAlert>
    <NSpin v-else-if="!manifests.catalog" class="loading" size="large" />
    <NAlert v-else-if="!entry" type="warning" title="Unknown resource">
      The database does not describe the resource of this link.
    </NAlert>
    <div v-else class="body">
      <div class="toolbar">
        <NBreadcrumb class="trail">
          <NBreadcrumbItem
            v-for="(crumb, i) in trailOf(manifests.catalog, state.at)"
            :key="i"
            :clickable="crumb.at !== null"
          >
            <RouterLink v-if="crumb.at" :to="below(crumb.at)">{{ crumb.label }}</RouterLink>
            <template v-else>{{ crumb.label }}</template>
          </NBreadcrumbItem>
        </NBreadcrumb>
        <NInput
          v-model:value="filter"
          class="filter"
          placeholder="Filter by name"
          :input-props="{ 'aria-label': 'Filter by name' }"
          clearable
          size="small"
        />
        <NSelect
          class="sort"
          size="small"
          :value="state.sort"
          :options="SORTS"
          @update:value="(sort: Sort) => change({ sort })"
        />
        <RouterLink class="census-link" :to="censusLink(state, state.at)">Census</RouterLink>
      </div>
      <div class="toolbar">
        <NRadioGroup
          size="small"
          :value="state.set ?? ''"
          @update:value="(set: MatrixSet | '') => change({ set: set || null })"
        >
          <NRadioButton v-for="set in sets" :key="set.value" :value="set.value" :title="set.title">
            {{ set.label }} ({{ set.count.toLocaleString('en') }})
          </NRadioButton>
        </NRadioGroup>
        <div class="legend">
          <span
            ><i class="swatch" /><i class="swatch other" /> a change: a gap, another colour</span
          >
          <span><i class="swatch none" /> not there</span>
          <span><i class="swatch unknown" /> not analyzed</span>
        </div>
      </div>

      <NAlert v-if="error" type="error" title="The matrix could not be loaded">
        {{ error }} <NButton size="tiny" @click="reload">Retry</NButton>
      </NAlert>
      <NAlert v-else-if="!state.branch && state.commits.length === 0" type="info">
        Choose a branch.
      </NAlert>
      <NEmpty v-else-if="!loading && lines.length === 0" class="empty" :description="emptyReason" />
      <template v-else>
        <MatrixGrid
          v-if="lines.length > 0"
          :columns="columns"
          :lines="lines"
          :label-of="labelOf"
          :explain="explain"
          @open-cell="openCell"
          @open-column="openColumn"
          @visible="lookForAttached"
          @end="next && !loading && (wanted = count + PAGE)"
        >
          <template #corner>
            <span v-if="summary && summary.containerIn !== columns.length" class="hint">
              Only in {{ summary.containerIn }} of {{ columns.length }} commits
            </span>
          </template>
          <template #name="{ line }">
            <IconLink
              v-if="isContainer(line)"
              :icon="FolderOpenOutline"
              :title="`Go into ${line.name}`"
              :to="below(line.selector)"
            />
            <RouterLink
              class="row-name"
              :title="`Timeline of ${line.name}`"
              :to="timelineLink(state, line.selector)"
              >{{ line.name || '(unnamed)' }}</RouterLink
            >
            <RouterLink
              v-for="resource in attachedTo(line)"
              :key="resource.title"
              class="attached"
              :to="resource.to"
              >{{ resource.title }}</RouterLink
            >
          </template>
        </MatrixGrid>
        <div class="footer">
          <span>
            {{ count.toLocaleString('en') }} row{{ count === 1 ? '' : 's'
            }}{{ next ? ', more as you scroll' : '' }}
          </span>
          <NSpin v-if="loading" :size="14" />
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.matrix-view {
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
  gap: 12px;
  max-width: 1800px;
  margin: 0 auto;
  padding: 16px 24px;
}

.toolbar,
.legend,
.footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}

.trail {
  flex: 1;
}

.trail a {
  color: inherit;
  text-decoration: none;
}

.census-link {
  color: #18794e;
}

.filter {
  width: 240px;
}

.sort {
  width: 200px;
}

.legend,
.footer,
.hint {
  font-size: 12px;
  color: #4b5563;
}

.swatch {
  display: inline-block;
  box-sizing: border-box;
  width: 22px;
  height: 14px;
  margin-right: 2px;
  vertical-align: middle;
  background: #8dd3c7;
  border: 1px solid rgb(0 0 0 / 35%);
  border-radius: 4px;
}

.swatch.other {
  background: #bebada;
}

.swatch.none {
  background: none;
  border-style: dotted;
}

.swatch.unknown {
  background: repeating-linear-gradient(45deg, #fff 0 4px, #9ca3af 4px 6px);
}

.empty {
  padding: 60px;
  background: white;
  border-radius: 12px;
}

.row-name {
  flex: 1;
  overflow: hidden;
  font-size: 13px;
  color: #111827;
  text-decoration: none;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.row-name:hover {
  text-decoration: underline;
}

.attached {
  flex: none;
  padding: 0 5px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 11px;
  color: #18794e;
  text-decoration: none;
}
</style>
