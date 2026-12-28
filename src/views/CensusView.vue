<script setup lang="ts">
import { computed } from 'vue'
import {
  NAlert,
  NButton,
  NCheckbox,
  NEmpty,
  NInput,
  NRadioButton,
  NRadioGroup,
  NSelect,
  NSpin
} from 'naive-ui'
import CensusChart from '@/components/CensusChart.vue'
import CensusFilters from '@/components/CensusFilters.vue'
import CensusItems from '@/components/CensusItems.vue'
import SpanBar from '@/components/SpanBar.vue'
import { useAsync } from '@/composables/useAsync'
import {
  columnsOf,
  inspectLink,
  useSpanRoute,
  type SpanState,
  type Transition
} from '@/composables/useSpanRoute'
import { CensusDocument, CensusTransitionsDocument } from '@/graphql-types'
import { rendererOf, reveal } from '@/renderers'
import { loadBranches, query } from '@/resources/api'
import { groupByBranch } from '@/resources/branches'
import { analyzedOnly, entryTitle, seriesOf, valueLabel, withValue } from '@/resources/census'
import type { PropSpec } from '@/resources/catalog'
import { propTitle } from '@/resources/format'
import { childSelector, collection, parseSelector } from '@/resources/selector'
import { useManifestStore } from '@/stores/manifests'

/** How many items have each value of a property, in many commits. */
const manifests = useManifestStore()
const { state, change } = useSpanRoute()
const { error: manifestError } = useAsync(() => true, manifests.load)

// ===================================================================
// QUESTION
// ===================================================================

/** `at` is a directory, and the entry point of what is counted in it */
const place = computed(() => {
  const { source, rel } = parseSelector(state.value.at)
  return { directory: source ?? state.value.at, rel }
})
const entries = computed(() => manifests.catalog?.attached ?? [])
const entry = computed(() => entries.value.find(({ rel }) => rel === place.value.rel))
const names = computed(() =>
  state.value.below ? parseSelector(`/${state.value.below}`).names : []
)
const kinds = computed(() =>
  entry.value ? manifests.catalog!.kindsAt(entry.value, names.value.length) : []
)
const specs = computed(() => manifests.catalog?.propsOf(kinds.value) ?? [])
/** Filters are about the items themselves, not what is below them */
const itemSpecs = computed(
  () => (entry.value && manifests.catalog?.propsOf(entry.value.kinds)) ?? []
)
const spec = computed(() => specs.value.find(({ name }) => name === state.value.prop))

const of = computed(() => ({
  items: state.value.at,
  also: state.value.also,
  direct: state.value.direct,
  where: state.value.where,
  path: names.value,
  prop: state.value.prop || null,
  ignoreCase: state.value.ignoreCase
}))
const isAsked = computed(() => !!entry.value && kinds.value.length > 0)

const {
  data: groups,
  error,
  loading,
  reload
} = useAsync(
  () => {
    const { branch, commits, ignoreCase } = state.value
    return isAsked.value && (branch || commits.length > 0)
      ? { of: of.value, branch, commits, ignoreCase }
      : null
  },
  async ({ of, ...span }) => {
    const counting = query(CensusDocument, { of, ...columnsOf(span) })
    // A branch has its own order: a security update of an old release comes before the next release
    if (span.commits.length === 0) {
      return [{ branch: span.branch, columns: (await counting).census }]
    }
    const [{ census }, owners] = await Promise.all([counting, loadBranches()])
    return groupByBranch(census, ({ commit }) => commit, owners)
  }
)
const data = computed(() => groups.value?.flatMap(({ columns }) => columns) ?? null)
const columns = computed(() => {
  const all = analyzedOnly(data.value ?? [])
  return state.value.known && spec.value ? withValue(all) : all
})
const series = computed(() => seriesOf(columns.value, spec.value?.type === 'int'))
const isPartial = computed(() => !!spec.value && data.value?.some(({ without }) => without > 0))
const isEmpty = computed(
  () => !!data.value && data.value.every(({ analyzed, total }) => analyzed && total === 0)
)
const unanalyzed = computed(() => data.value?.filter(({ analyzed }) => !analyzed) ?? [])
/** Of the list below the chart, that such commits make too short */
const unanalyzedListed = computed(() => {
  const { cell, base, target } = state.value
  const listed = cell ? [cell.commit] : [base, target]
  return unanalyzed.value.filter(({ commit }) => listed.includes(commit.hash))
})

// ===================================================================
// FORM
// ===================================================================

const NOTHING_LISTED: Partial<SpanState> = { cell: null, change: null, rows: 0 }
/** Another question: what is listed is the answer to the one before */
const ask = (patch: Partial<SpanState>) => change({ ...NOTHING_LISTED, all: false, ...patch })

const firstProp = (kinds: string[]) => manifests.catalog!.propsOf(kinds)[0]?.name ?? ''

const entryOptions = computed(() =>
  entries.value.map((entry) => ({
    label: entryTitle(manifests.catalog!, entry),
    value: entry.rel
  }))
)
const openEntry = (rel: string) =>
  ask({
    at: collection(place.value.directory, rel),
    where: [],
    below: '',
    prop: firstProp(manifests.catalog!.entry(rel)!.kinds)
  })

const typedNames = (text: string) => text.split('/').filter(Boolean)
const directoryText = computed(() =>
  [place.value.directory, ...state.value.also]
    .map((directory) => `/${parseSelector(directory).names.join('/')}`)
    .join(', ')
)
/** Several are separated by commas, which a name can also have */
function setDirectories(text: string) {
  const [directory, ...also] = text
    .split(/,(?=\s*\/)/)
    .map((path) => typedNames(path.trim()).reduce(childSelector, '/'))
  const { rel } = place.value
  ask({ at: rel ? collection(directory, rel) : directory, also })
}
function setBelow(text: string) {
  const below = typedNames(text.trim())
  ask({
    below: below.reduce(childSelector, '/').slice(1),
    prop: firstProp(manifests.catalog!.kindsAt(entry.value!, below.length))
  })
}
const isDeep = computed(() =>
  entry.value?.kinds.some((kind) => manifests.catalog!.isContainer(kind))
)

const propOptions = computed(() => [
  ...specs.value.map(({ name }) => ({ label: propTitle(name), value: name })),
  { label: names.value.length > 0 ? 'Whether it is there' : 'How many there are', value: '' }
])

// ===================================================================
// LISTS
// ===================================================================

const labelOf = (spec: PropSpec | undefined, value: string | null) =>
  valueLabel(spec, value, entry.value && rendererOf(entry.value).formatProp)
const formatValue = (value: string | null) => labelOf(spec.value, value)
/** A legend that only says yes or no would not be understood */
const legendOf = (value: string | null) =>
  spec.value?.format === 'flag' && value !== null
    ? `${propTitle(spec.value.name)}: ${formatValue(value)}`
    : formatValue(value)

const commitName = (hash: string) =>
  data.value?.find(({ commit }) => commit.hash === hash)?.commit.name ?? hash.slice(0, 7)
const commitOptions = computed(
  () => data.value?.map(({ commit }) => ({ label: commit.name, value: commit.hash })) ?? []
)

const { data: transitions, error: transitionsError } = useAsync(
  () => {
    const { base, target } = state.value
    return isAsked.value && base && target ? { of: of.value, base, target } : null
  },
  async (variables) => (await query(CensusTransitionsDocument, variables)).censusChanges.transitions
)
const compared = computed(() => !!state.value.base && !!state.value.target)
const compare = (patch: Partial<SpanState>) => change({ ...NOTHING_LISTED, ...patch })
const isChosen = ({ from, to }: Transition) =>
  state.value.change?.from === from && state.value.change?.to === to

const listTitle = computed(() => {
  const { cell, base, target } = state.value
  const what = spec.value ? `${propTitle(spec.value.name)}: ` : ''
  if (!cell) return `${what}changes from ${commitName(base)} to ${commitName(target)}`
  return `${what}${formatValue(cell.value)}, in ${commitName(cell.commit)}`
})

/** The file. What is attached to a directory is about the whole of it: there, the item itself */
function inspect(selector: string) {
  const { catalog } = manifests
  const { branch, ignoreCase, cell, base, target } = state.value
  const file = parseSelector(selector).source!
  const shown = catalog!.isOnContainers(entry.value!)
    ? reveal(entry.value!, selector)
    : reveal(catalog!.root, file)
  return cell
    ? inspectLink(cell.commit, { branch, ignoreCase, ...shown })
    : inspectLink(target, { branch, ignoreCase, ...shown }, base)
}
</script>

<template>
  <div class="census-view">
    <SpanBar title="Census" :commits="data?.map(({ commit }) => commit) ?? []" />
    <NAlert v-if="manifestError" type="error">{{ manifestError }}</NAlert>
    <NSpin v-else-if="!manifests.catalog" class="loading" size="large" />
    <div v-else class="body">
      <div class="form">
        <label>
          Count
          <NSelect
            class="entry"
            :value="entry?.rel ?? null"
            :options="entryOptions"
            placeholder="Choose what to count"
            size="small"
            filterable
            @update:value="openEntry"
          />
        </label>
        <label>
          In
          <NInput
            :key="directoryText"
            class="directory"
            :default-value="directoryText"
            :input-props="{ 'aria-label': 'Directories, separated by commas' }"
            size="small"
            @change="setDirectories"
          />
        </label>
        <NCheckbox :checked="state.direct" @update:checked="(direct: boolean) => ask({ direct })"
          >Not further down</NCheckbox
        >
        <label v-if="isDeep">
          Below each one
          <NInput
            :key="state.below"
            class="below"
            :default-value="names.join('/')"
            placeholder="name/name"
            :input-props="{ 'aria-label': 'Names below each one' }"
            size="small"
            clearable
            @change="setBelow"
          />
        </label>
        <label v-if="entry">
          By
          <NSelect
            class="prop"
            :value="state.prop"
            :options="propOptions"
            size="small"
            @update:value="(prop: string) => ask({ prop })"
          />
        </label>
        <CensusFilters
          v-if="entry && itemSpecs.length > 0"
          :key="entry.rel"
          :where="state.where"
          :census="{ of, ...columnsOf(state) }"
          :specs="itemSpecs"
          :label-of="labelOf"
          @change="(where) => ask({ where })"
        />
        <NCheckbox
          v-if="isPartial || state.known"
          :checked="state.known"
          @update:checked="(known: boolean) => change({ known })"
          >Only those with a value</NCheckbox
        >
        <NRadioGroup
          v-if="entry"
          class="unit"
          size="small"
          :value="state.shares"
          @update:value="(shares: boolean) => change({ shares })"
        >
          <NRadioButton :value="false">Counts</NRadioButton>
          <NRadioButton :value="true">Shares</NRadioButton>
        </NRadioGroup>
      </div>

      <NAlert v-if="!state.branch && state.commits.length === 0" type="info">
        Choose a branch.
      </NAlert>
      <NAlert v-else-if="!entry" type="info">
        Choose what to count: a resource of the files, or an attribute.
      </NAlert>
      <NAlert v-else-if="kinds.length === 0" type="warning">
        Nothing can be that far below: use fewer names.
      </NAlert>
      <NAlert v-else-if="error" type="error" title="The census could not be loaded">
        {{ error }} <NButton size="tiny" @click="reload">Retry</NButton>
      </NAlert>
      <div v-else-if="loading" class="loading">
        <NSpin /> Counting in every commit. This can take a while on large systems.
      </div>
      <NEmpty
        v-else-if="isEmpty"
        class="empty"
        :description="`Nothing to count in ${directoryText}, in any of these commits`"
      />
      <template v-else-if="data">
        <NAlert v-if="unanalyzed.length > 0" type="warning">
          {{ unanalyzed.length }} of {{ data.length }} commits are partly analyzed: their numbers
          would be too low, and are not shown.
        </NAlert>
        <CensusChart
          :columns="columns"
          :groups="groups!.map(({ branch, columns }) => ({ branch, size: columns.length }))"
          :drawn="series"
          :shares="state.shares"
          :show-all="state.all"
          :selected="state.cell"
          :label-of="legendOf"
          @select="(cell) => change({ ...NOTHING_LISTED, cell })"
          @toggle-all="change({ all: !state.all })"
        />

        <div class="form">
          <label>
            Changes between
            <NSelect
              class="commit"
              :value="state.base || null"
              :options="commitOptions"
              placeholder="Commit"
              size="small"
              filterable
              @update:value="(base: string) => compare({ base })"
            />
          </label>
          <label>
            and
            <NSelect
              class="commit"
              :value="state.target || null"
              :options="commitOptions"
              placeholder="Commit"
              size="small"
              filterable
              @update:value="(target: string) => compare({ target })"
            />
          </label>
        </div>

        <NAlert v-if="(state.cell || compared) && unanalyzedListed.length > 0" type="warning">
          Partly analyzed: {{ unanalyzedListed.map(({ commit }) => commit.name).join(', ') }}. This
          list is not complete.
        </NAlert>
        <CensusItems
          v-if="state.cell || compared"
          :of="of"
          :title="listTitle"
          empty="Everything that is in both has the same value"
          :label-of="formatValue"
          :link-of="inspect"
        >
          <template v-if="!state.cell">
            <span v-if="transitionsError">{{ transitionsError }}</span>
            <div v-else-if="transitions?.length" class="transitions">
              <NButton
                v-for="{ from = null, to = null, count } in transitions"
                :key="JSON.stringify([from, to])"
                size="small"
                :type="isChosen({ from, to }) ? 'success' : 'default'"
                :aria-pressed="isChosen({ from, to })"
                @click="compare({ change: isChosen({ from, to }) ? null : { from, to } })"
              >
                {{ formatValue(from) }} → {{ formatValue(to) }} ({{ count.toLocaleString('en') }})
              </NButton>
            </div>
          </template>
          <NButton v-else size="small" @click="change(NOTHING_LISTED)">Close</NButton>
        </CensusItems>
      </template>
    </div>
  </div>
</template>

<style scoped>
.census-view {
  min-height: 100vh;
  background: #f3f4f6;
}

.body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 1800px;
  margin: 0 auto;
  padding: 16px 24px;
}

.form,
.form > label,
.transitions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.form {
  gap: 12px 20px;
}

.entry,
.prop,
.commit {
  width: 200px;
}

.directory {
  width: 260px;
}

.below {
  width: 150px;
}

.unit {
  margin-left: auto;
}

.transitions {
  max-height: 110px;
  overflow-y: auto;
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 80px;
  color: #4b5563;
}

.empty {
  padding: 60px;
  background: white;
  border-radius: 12px;
}
</style>
