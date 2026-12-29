<script setup lang="ts">
import { computed, h, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  NAlert,
  NButton,
  NCheckbox,
  NDataTable,
  NInput,
  NSpin,
  type DataTableColumns
} from 'naive-ui'
import { useDebounced } from '@/composables/useDebounced'
import { text } from '@/composables/useInspectorRoute'
import { usePages } from '@/composables/usePages'
import { inspectLink, provenanceLink } from '@/composables/useSpanRoute'
import { LifespansDocument, type LifespansQuery } from '@/graphql-types'
import { reveal } from '@/renderers'
import { MAX_PAGE, query } from '@/resources/api'
import type { Catalog } from '@/resources/catalog'
import { describeProps } from '@/resources/format'
import { describeSelector, parseSelector } from '@/resources/selector'
import ReferenceList from './ReferenceList.vue'

/** Every node of a kind: which branch has it, from when to when, and what refers to it. */
const props = defineProps<{ catalog: Catalog; kind: string }>()

type Lifespan = LifespansQuery['lifespans']['items'][number]
interface Row {
  key: string
  life: Lifespan
  values: string
  /** The oldest reference of each title: the others are in the details of the node */
  references: Lifespan['references']
  text: string
}

const route = useRoute()
const router = useRouter()
const change = (patch: Record<string, string | undefined>) =>
  router.replace({ query: { ...route.query, ...patch } })
const filter = useDebounced(
  () => text(route.query.filter),
  (filter) => change({ filter: filter || undefined })
)
const isReferredOnly = computed(() => !!text(route.query.referred))

const words = computed(() => text(route.query.filter).toLowerCase().split(/\s+/).filter(Boolean))
/** Too many to list them all: then the API looks for the words, in the values only */
const areMany = ref(false)
watch(
  () => props.kind,
  () => (areMany.value = false)
)

const { pages, loading, error, reload } = usePages(
  () => ({ kind: props.kind, words: areMany.value ? words.value : [] }),
  async ({ kind, words }, first, after) => {
    const { lifespans } = await query(LifespansDocument, { kind, words, first, after })
    if (!lifespans.isComplete) areMany.value = true
    return lifespans
  },
  ({ items }) => items.length,
  () => MAX_PAGE
)

const day = (date: string) => date.slice(0, 10)

const rows = computed(() =>
  pages.value.flatMap(({ items }) =>
    items.map((life): Row => {
      const values = describeProps(props.catalog, null, life.node)
      const references = life.references.filter(
        ({ title }, i, all) => all.findIndex((other) => other.title === title) === i
      )
      return {
        key: `${life.node.hash} ${life.branch}`,
        life,
        values,
        references,
        text: [
          life.branch,
          life.first.name,
          life.last.name,
          values,
          ...life.selectors.map(describeSelector),
          ...references.map(({ title, first }) => `${title} ${first.commit.name}`)
        ]
          .join(' ')
          .toLowerCase()
      }
    })
  )
)
const shown = computed(() =>
  // Every word, in any order: `centos 0.9`
  rows.value.filter(
    ({ text, references }) =>
      (!isReferredOnly.value || references.length > 0) &&
      words.value.every((word) => text.includes(word))
  )
)
const isRefused = computed(() => pages.value.some(({ isComplete }) => !isComplete))

const inspect = ({ node, selectors, branch, first }: Lifespan) => {
  const entry = props.catalog.entry(parseSelector(selectors[0]).rel)!
  return inspectLink(first.hash, { branch, kind: node.kind, ...reveal(entry, selectors[0]) })
}
const by =
  (value: (row: Row) => string) =>
  (a: Row, b: Row): number =>
    value(a).localeCompare(value(b))
/** What nothing refers to comes last */
const referredOn = ({ references }: Row) => references[0]?.first.commit.date ?? '~'

const columns: DataTableColumns<Row> = [
  {
    key: 'branch',
    title: 'Branch',
    width: 170,
    sorter: by(({ life }) => life.branch),
    render: ({ life }) => life.branch
  },
  {
    key: 'path',
    title: 'Where',
    width: 220,
    render: ({ life }) => {
      const [first, ...others] = life.selectors
      const title = life.selectors.map(describeSelector).join('\n')
      return h('span', { title }, [
        h(RouterLink, { to: provenanceLink(life.node, first, life.branch) }, () =>
          describeSelector(first)
        ),
        others.length > 0 ? ` and ${others.length} more` : ''
      ])
    }
  },
  { key: 'values', title: 'Values', minWidth: 240 },
  {
    key: 'first',
    title: 'First seen',
    width: 140,
    sorter: by(({ life }) => life.first.date),
    render: ({ life }) => [
      `${day(life.first.date)} `,
      h(RouterLink, { to: inspect(life) }, () => life.first.name)
    ]
  },
  {
    key: 'last',
    title: 'Last seen',
    width: 140,
    sorter: by(({ life }) => life.last.date),
    render: ({ life }) => `${day(life.last.date)} ${life.last.name}`
  },
  {
    key: 'count',
    title: 'Commits',
    width: 110,
    sorter: (a, b) => a.life.commitCount - b.life.commitCount,
    render: ({ life: { commitCount, partialCount } }) =>
      partialCount > 0
        ? h(
            'span',
            { title: 'It may also be in the commits of the branch that are partly analyzed' },
            `${commitCount} (${partialCount} partly analyzed)`
          )
        : commitCount
  },
  {
    key: 'references',
    title: 'Referred to',
    width: 230,
    sorter: by(referredOn),
    render: ({ references }) => h(ReferenceList, { references })
  }
]
</script>

<template>
  <div class="lifespans">
    <div class="toolbar">
      <NInput
        v-model:value="filter"
        class="filter"
        size="small"
        :placeholder="`Filter: words of ${areMany ? 'the values' : 'any column'}`"
        :input-props="{ 'aria-label': 'Filter' }"
        clearable
      />
      <NCheckbox
        :checked="isReferredOnly"
        @update:checked="(only: boolean) => change({ referred: only ? '1' : undefined })"
        >Only what something refers to</NCheckbox
      >
      <NSpin v-if="loading" :size="16" />
      <span v-else-if="!isRefused">
        {{ shown.length.toLocaleString('en') }} of {{ rows.length.toLocaleString('en') }}, one row
        per branch
      </span>
    </div>
    <NAlert v-if="error" type="error" title="The list could not be loaded">
      {{ error }} <NButton size="tiny" @click="reload">Retry</NButton>
    </NAlert>
    <NAlert v-else-if="isRefused && !loading" type="info">
      There are too many to list them all. Filter them by {{ words.length > 0 ? 'more' : 'the' }}
      words of their values: a name, a path, a hash.
    </NAlert>
    <NDataTable
      v-else
      :columns="columns"
      :data="shown"
      :row-key="({ key }: Row) => key"
      :loading="loading && rows.length === 0"
      size="small"
      :pagination="{ pageSize: 50 }"
    />
  </div>
</template>

<style scoped>
.lifespans {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 24px;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 13px;
  color: #4b5563;
}

.filter {
  width: 320px;
}

:deep(td) {
  vertical-align: top;
  overflow-wrap: anywhere;
}

:deep(a) {
  color: #18794e;
}
</style>
