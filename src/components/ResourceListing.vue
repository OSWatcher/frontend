<script setup lang="ts">
import { computed, h, nextTick, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import {
  NAlert,
  NBreadcrumb,
  NBreadcrumbItem,
  NButton,
  NDataTable,
  NDropdown,
  NEmpty,
  NIcon,
  NInput,
  NSpin,
  type DataTableColumns
} from 'naive-ui'
import {
  ChevronDownOutline,
  ChevronForwardOutline,
  DocumentOutline,
  DownloadOutline,
  FolderOutline,
  GridOutline,
  ListOutline,
  LocateOutline,
  SearchOutline,
  StatsChartOutline,
  TimeOutline
} from '@vicons/ionicons5'
import { ChangeStatus } from '@/graphql-types'
import { useInspectorRoute } from '@/composables/useInspectorRoute'
import {
  censusLink,
  lifespansLink,
  matrixLink,
  provenanceLink,
  timelineLink
} from '@/composables/useSpanRoute'
import { useDebounced } from '@/composables/useDebounced'
import { PAGE, useListing, type ListItem } from '@/composables/useListing'
import type { RendererProps } from '@/renderers'
import type { Row } from '@/resources/api'
import { describeProps, formatChange, propTitle } from '@/resources/format'
import { childSelector, parseSelector, relativeTo } from '@/resources/selector'
import { CHANGE_STYLES } from '@/utils/changeStatus'
import { downloadFile, versionedName } from '@/utils/download'
import { exportDiff } from '@/utils/exportDiff'
import DiffStatusFilter from './DiffStatusFilter.vue'
import IconLink from './IconLink.vue'

/** What `at` contains: a table, whose items open or lead further down as the renderer says. */
const props = defineProps<RendererProps>()
const { state, change, browse } = useInspectorRoute()
const { expand, formatProp } = props.renderer

const { items, root, openRows, retry } = useListing(
  props.catalog,
  () => props.commits,
  () => state.value,
  expand === 'inline'
)

// ===================================================================
// NAVIGATION
// ===================================================================

const breadcrumbs = computed(() => {
  const { base, names } = parseSelector(state.value.at)
  let at = base
  return [
    { label: props.entry.title, at },
    ...names.map((name) => ({ label: name || '(unnamed)', at: (at = childSelector(at, name)) }))
  ]
})

/** What the views over time are about */
const span = computed(() => ({
  branch: state.value.branch || props.commits.target,
  ignoreCase: state.value.ignoreCase
}))

const relative = (row: Row) => relativeTo(state.value.at, row.selector)

function toggle(row: Row) {
  const { open } = state.value
  const item = relative(row)
  change({
    open: open.includes(item)
      ? open.filter((other) => other !== item && !other.startsWith(`${item}/`))
      : [...open, item]
  })
}

function openItem(row: Row, event: Event) {
  if (!expand || !row.hasChildren) return
  event.stopPropagation()
  if (expand === 'inline') browse(row.selector)
  else toggle(row)
}

const fold = (name: string) => (state.value.ignoreCase ? name.toLowerCase() : name)
const isSelected = (row: Row) =>
  !!state.value.select &&
  fold(relative(row)) === fold(state.value.select) &&
  (!state.value.kind || state.value.kind === row.kind)

const table = useTemplateRef('table')
watch(
  () => items.value.find((item) => item.type === 'row' && isSelected(item.row))?.key,
  async (key) => {
    if (!key) return
    await nextTick()
    // The types of Naive UI leave out what its virtual list accepts
    table.value?.scrollTo({ key } as object)
  },
  { immediate: true }
)

// ===================================================================
// FILTERS
// ===================================================================

const filterInput = useTemplateRef('filterInput')
const filter = useDebounced(
  () => state.value.filter,
  // One step back removes the filter, however many keys it took
  (filter) => change({ filter, rows: 0 }, { replace: !!state.value.filter })
)

function focusFilter(event: KeyboardEvent) {
  if (event.key !== '/' || document.activeElement?.matches('input, textarea')) return
  event.preventDefault()
  filterInput.value?.focus()
}
document.addEventListener('keydown', focusFilter)
onUnmounted(() => document.removeEventListener('keydown', focusFilter))

// ===================================================================
// ACTIONS
// ===================================================================

const isExporting = ref(false)

async function runExport(scope: 'level' | 'all') {
  isExporting.value = true
  try {
    await exportDiff(props.catalog, props.commits, state.value.at, scope === 'all')
  } catch (err) {
    console.error('Export failed:', err)
    alert('The export failed. Please try again.')
  } finally {
    isExporting.value = false
  }
}

async function download(row: Row, commit: string, hash: string) {
  try {
    await downloadFile(hash, row.name, versionedName(row.name, commit.slice(0, 7), hash))
  } catch (err) {
    console.error('Download failed:', err)
    alert(err instanceof Error ? err.message : 'Download failed')
  }
}

const action = (icon: object, title: string, onClick: () => void) =>
  h(
    NButton,
    {
      size: 'small',
      quaternary: true,
      title,
      'aria-label': title,
      onClick: (event: Event) => {
        event.stopPropagation()
        onClick()
      }
    },
    { icon: () => h(NIcon, { component: icon }) }
  )

function renderActions(row: Row) {
  const { base, target } = props.commits
  const { name, selector, kind } = row
  const link = (icon: object, title: string, to: RouteLocationRaw) =>
    h(IconLink, { icon, title, to })
  const buttons = [
    link(TimeOutline, `Timeline of ${name}`, timelineLink(span.value, selector, kind)),
    link(
      LocateOutline,
      `Where else is this ${name}`,
      provenanceLink((row.after ?? row.before)!, selector, state.value.branch)
    )
  ]
  if (props.catalog.isContainer(kind)) {
    buttons.push(link(GridOutline, `Heatmap of ${name}`, matrixLink(span.value, selector)))
  }
  if (props.catalog.isFile(row.kind)) {
    const versions = [
      { side: 'old', commit: base, version: row.before },
      { side: 'new', commit: target, version: row.after }
    ]
    for (const { side, commit, version } of versions) {
      if (!commit || !version) continue
      const title = base ? `Download the ${side} ${row.name}` : `Download ${row.name}`
      buttons.push(action(DownloadOutline, title, () => download(row, commit, version.hash)))
    }
  }
  return h('div', { class: 'actions' }, buttons)
}

// ===================================================================
// TABLE
// ===================================================================

function renderNote({ parent, level }: Extract<ListItem, { type: 'note' }>) {
  if (level.loading) return [h(NSpin, { size: 14 }), ' Loading…']
  if (level.error) {
    const onClick = () => retry(parent)
    return [`${level.error} `, h(NButton, { text: true, type: 'primary', onClick }, () => 'Retry')]
  }
  if (!level.next) return 'Empty'
  const onClick = () => browse(parent.selector)
  return h(NButton, { text: true, type: 'primary', onClick }, () => `More in ${parent.name}…`)
}

function renderName(item: ListItem) {
  const indent = { paddingLeft: `${item.depth * 24}px` }
  if (item.type === 'note') return h('div', { class: 'name note', style: indent }, renderNote(item))
  if (item.type === 'group') return h('strong', { class: 'name', style: indent }, item.title)
  const { row, open } = item
  const isOpenable = !!expand && row.hasChildren
  return h('div', { class: 'name', style: indent }, [
    isOpenable
      ? h(
          NButton,
          {
            text: true,
            class: 'toggle',
            'aria-expanded': open,
            'aria-label': `${open ? 'Close' : 'Open'} ${row.name}`,
            onClick: (event: Event) => {
              event.stopPropagation()
              toggle(row)
            }
          },
          { icon: () => h(NIcon, { component: open ? ChevronDownOutline : ChevronForwardOutline }) }
        )
      : h('span', { class: 'toggle' }),
    expand === 'inline' &&
      h(NIcon, {
        class: props.catalog.isContainer(row.kind) ? 'container-icon' : 'leaf-icon',
        component: props.catalog.isContainer(row.kind) ? FolderOutline : DocumentOutline
      }),
    h(
      'button',
      { class: 'name-text', title: row.name, onClick: (event: Event) => openItem(row, event) },
      renderText(row.name || '(unnamed)')
    )
  ])
}

/** Long names that start the same differ at their end: the middle is cut */
const TAIL = 30
const renderText = (name: string) =>
  name.length <= TAIL + 10
    ? name
    : [h('span', name.slice(0, -TAIL)), h('span', { class: 'tail' }, name.slice(-TAIL))]

const specs = props.catalog.propsOf(
  expand === 'inline' ? props.catalog.kindsBelow(props.entry) : props.entry.kinds
)

/** With more columns of properties, the names and the values are all cut */
const MAX_COLUMNS = 7

/** The properties that say something: some are the name again, or nothing has them */
const shownSpecs = computed(() =>
  specs.filter((spec) =>
    items.value.some((item) => {
      if (item.type !== 'row') return false
      const { before, after, name } = item.row
      const text = formatChange(spec, before, after, formatProp)
      return text !== '' && text !== name
    })
  )
)

const propColumns = computed<DataTableColumns<ListItem>>(() =>
  shownSpecs.value.length > MAX_COLUMNS
    ? [
        {
          key: 'props',
          title: 'Properties',
          render: (item) =>
            item.type === 'row'
              ? describeProps(props.catalog, item.row.before, item.row.after, formatProp)
              : ''
        }
      ]
    : shownSpecs.value.map((spec) => ({
        key: `prop-${spec.name}`,
        title: propTitle(spec.name),
        minWidth: 110,
        ellipsis: { tooltip: true },
        render: (item) =>
          item.type === 'row' ? formatChange(spec, item.row.before, item.row.after, formatProp) : ''
      }))
)

const columns = computed<DataTableColumns<ListItem>>(() => [
  {
    key: 'name',
    // The items can also have a property of this name
    title:
      shownSpecs.value.length <= MAX_COLUMNS && shownSpecs.value.some(({ name }) => name === 'name')
        ? 'Item'
        : 'Name',
    minWidth: 280,
    width: propColumns.value.length > 0 ? '36%' : undefined,
    render: renderName
  },
  ...(props.commits.base
    ? [
        {
          key: 'status',
          title: 'Change',
          width: 110,
          render: (item: ListItem) =>
            item.type === 'row' && item.row.status ? CHANGE_STYLES[item.row.status].label : ''
        }
      ]
    : []),
  ...propColumns.value,
  {
    key: 'actions',
    title: 'Actions',
    width: props.commits.base ? 170 : 130,
    render: (item) => (item.type === 'row' ? renderActions(item.row) : '')
  }
])

function rowProps(item: ListItem) {
  if (item.type !== 'row') return {}
  const { row } = item
  return {
    class: [
      row.status && `change-${row.status.toLowerCase()}`,
      isSelected(row) && 'selected-row'
    ].filter(Boolean),
    style: 'cursor: pointer',
    onClick: () => change({ select: relative(row), kind: row.kind })
  }
}

const count = computed(() => {
  const { rows, next, total, loading } = root.value
  const listed = rows.length.toLocaleString('en')
  if (loading) return `${listed} listed so far`
  if (!next) return `${listed} item${rows.length === 1 ? '' : 's'}`
  return total === null ? `${listed} items, and more` : `${listed} of ${total.toLocaleString('en')}`
})
</script>

<template>
  <div class="listing">
    <div class="toolbar">
      <NBreadcrumb v-if="expand === 'inline'" class="breadcrumb">
        <NBreadcrumbItem v-for="crumb in breadcrumbs" :key="crumb.at" @click="browse(crumb.at)">
          {{ crumb.label }}
        </NBreadcrumbItem>
      </NBreadcrumb>
      <NInput
        ref="filterInput"
        v-model:value="filter"
        class="filter"
        placeholder="Filter by name (press /)"
        :input-props="{ 'aria-label': 'Filter by name' }"
        clearable
        size="small"
      >
        <template #prefix><NIcon :component="SearchOutline" /></template>
      </NInput>
      <RouterLink :to="matrixLink(span, state.at)" class="heatmap-link">
        <NIcon :component="GridOutline" /> Heatmap
      </RouterLink>
      <RouterLink :to="censusLink(span, state.at)" class="heatmap-link">
        <NIcon :component="StatsChartOutline" /> Census
      </RouterLink>
      <RouterLink
        v-for="kind in catalog.isReferred(entry.kinds) ? entry.kinds : []"
        :key="kind"
        :to="lifespansLink(kind)"
        class="heatmap-link"
      >
        <NIcon :component="ListOutline" /> Everywhere
      </RouterLink>
      <template v-if="commits.base">
        <DiffStatusFilter
          :model-value="state.status"
          @update:model-value="(status: ChangeStatus[]) => change({ status, rows: 0 })"
        />
        <NDropdown
          trigger="click"
          :options="[
            { key: 'level', label: 'This level' },
            { key: 'all', label: 'Everything below' }
          ]"
          @select="runExport"
        >
          <NButton size="small" :loading="isExporting" :disabled="isExporting">
            <template #icon><NIcon :component="DownloadOutline" /></template>
            Export
          </NButton>
        </NDropdown>
      </template>
    </div>

    <NAlert v-if="root.error" type="error" title="This content could not be loaded">
      {{ root.error }}
      <NButton size="tiny" @click="retry()">Retry</NButton>
    </NAlert>
    <NEmpty
      v-else-if="!root.loading && items.length === 0"
      class="empty"
      :description="
        state.filter
          ? `No name contains “${state.filter}”`
          : commits.base
            ? 'No difference'
            : 'This is empty'
      "
    />
    <div v-else class="table">
      <NDataTable
        ref="table"
        :columns="columns"
        :data="items"
        :row-key="(item: ListItem) => item.key"
        :row-props="rowProps"
        :loading="root.loading && items.length === 0"
        size="small"
        virtual-scroll
        :max-height="600"
      />
      <div class="footer">
        <span>{{ count }}</span>
        <NSpin v-if="root.loading" :size="14" />
        <NButton
          v-else-if="root.next"
          size="small"
          @click="change({ rows: root.rows.length + PAGE }, { replace: true })"
        >
          Load {{ PAGE }} more
        </NButton>
      </div>
    </div>

    <slot name="panels" :rows="openRows" />
  </div>
</template>

<style scoped>
.listing {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

.breadcrumb {
  flex: 1;
}

.heatmap-link {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #18794e;
  text-decoration: none;
}

.filter {
  width: 250px;
}

.table,
.empty {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
}

.empty {
  padding: 60px 20px;
}

.footer {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 28px;
  padding: 8px 16px;
  font-size: 13px;
  color: #6b7280;
}

:deep(.name) {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

:deep(.note) {
  color: #6b7280;
}

:deep(.toggle) {
  flex: 0 0 18px;
}

:deep(.container-icon) {
  flex: none;
  color: #f59e0b;
}

:deep(.leaf-icon) {
  flex: none;
  color: #6b7280;
}

:deep(.name-text) {
  overflow: hidden;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  color: inherit;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

:deep(.name-text:has(.tail)) {
  display: flex;
  min-width: 0;
}

:deep(.name-text span) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: pre;
}

:deep(.name-text .tail) {
  flex: none;
}

:deep(.actions) {
  display: flex;
}

:deep(.change-added .n-data-table-td) {
  background: #dcfce7;
}

:deep(.change-modified .n-data-table-td) {
  background: #fef3c7;
}

:deep(.change-removed .n-data-table-td) {
  background: #fee2e2;
}

:deep(.selected-row .n-data-table-td) {
  background: #dbeafe;
}
</style>
