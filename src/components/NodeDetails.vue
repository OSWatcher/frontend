<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { NAlert, NButton, NCard, NIcon, NSpin } from 'naive-ui'
import { CloseOutline } from '@vicons/ionicons5'
import { useAsync } from '@/composables/useAsync'
import { useInspectorRoute } from '@/composables/useInspectorRoute'
import { provenanceLink, timelineLink } from '@/composables/useSpanRoute'
import {
  ChildrenDocument,
  ReferencesDocument,
  ResolutionState,
  ResolveDocument
} from '@/graphql-types'
import { query, type Commits } from '@/resources/api'
import type { Catalog, Entry } from '@/resources/catalog'
import { formatProp as format, propTitle, type PropFormatter } from '@/resources/format'
import { collection, parseSelector } from '@/resources/selector'
import ReferenceList from './ReferenceList.vue'

/** All that is known about the selected item, in each commit. */
const props = defineProps<{
  catalog: Catalog
  commits: Commits
  selector: string
  kind: string
  branch: string
  ignoreCase: boolean
  formatProp?: PropFormatter
}>()
const { change, browse } = useInspectorRoute()

const name = computed(() => parseSelector(props.selector).names.at(-1))
/** Enough of an attribute to identify the node: there is usually one */
const MAX_ATTRIBUTES = 20

/** The manifests say what a node can have: the API only tells what can be browsed. */
async function attributesOf({ kind, hash }: { kind: string; hash: string }) {
  const { catalog, formatProp } = props
  const attributes = catalog.entries.filter(({ from, display }) => !display && from.includes(kind))
  const lists = await Promise.all(
    attributes.map(async ({ rel, title }) => {
      const variables = { of: { kind, hash }, rel, first: MAX_ATTRIBUTES, withTotal: false }
      const { children } = await query(ChildrenDocument, variables)
      return children!.items.flatMap(({ name, node }) => {
        const specs = catalog.propsOf([node.kind])
        return specs.length === 0
          ? [{ title, text: name }]
          : specs.map((spec) => ({
              title: title || propTitle(spec.name),
              text: format(spec, node.props[spec.name], formatProp)
            }))
      })
    })
  )
  return lists.flat()
}

async function referencesOf({ kind, hash }: { kind: string; hash: string }) {
  if (!props.catalog.isReferred([kind])) return []
  return (await query(ReferencesDocument, { of: { kind, hash } })).references ?? []
}

/** What the node says, with what refers to it */
async function describe(node: { kind: string; hash: string; props: Record<string, unknown> }) {
  const [attributes, references] = await Promise.all([attributesOf(node), referencesOf(node)])
  return {
    rows: [
      ...props.catalog.propsOf([node.kind]).map((spec) => ({
        title: propTitle(spec.name),
        text: format(spec, node.props[spec.name], props.formatProp),
        references: references.filter(({ names, prop }) => names.length === 0 && prop === spec.name)
      })),
      ...attributes.map((attribute) => ({ ...attribute, references: [] }))
    ],
    below: references.filter(({ names }) => names.length > 0)
  }
}

const { data, error, loading } = useAsync(
  () => ({
    commits: props.commits,
    selector: props.selector,
    kind: props.kind,
    ignoreCase: props.ignoreCase
  }),
  async ({ commits: { base, target }, selector, kind, ignoreCase }) => {
    const hashes = base ? [base, target] : [target]
    const { resolve } = await query(ResolveDocument, {
      targets: hashes.map((commit) => ({ commit, selector, kind: kind || null })),
      ignoreCase
    })
    return Promise.all(
      resolve.map(async ({ state, node }, i) => ({
        title: hashes.length > 1 ? ['Before', 'After'][i] : '',
        state,
        node,
        ...(node ? await describe(node) : { rows: [], below: [] })
      }))
    )
  }
)

/** What is attached to the item in either commit, and has a tab */
const resources = computed(() => {
  const rels = data.value?.flatMap(({ node }) => node?.entryPoints ?? []) ?? []
  return props.catalog.entries.filter(({ rel, display }) => rel && display && rels.includes(rel))
})

const openResource = ({ rel }: Entry) => browse(collection(props.selector, rel!))
</script>

<template>
  <NCard size="small" class="details" :title="name || '(unnamed)'">
    <template #header-extra>
      <NButton
        quaternary
        size="tiny"
        aria-label="Close the details"
        @click="change({ select: '', kind: '' })"
      >
        <template #icon><NIcon :component="CloseOutline" /></template>
      </NButton>
    </template>

    <NAlert v-if="error" type="error">{{ error }}</NAlert>
    <NSpin v-else-if="loading" :size="20" />
    <template v-else-if="data">
      <section v-for="version in data" :key="version.title">
        <h5 v-if="version.title">{{ version.title }}</h5>
        <p v-if="version.state === ResolutionState.Absent">Not there</p>
        <p v-else-if="version.state === ResolutionState.NotExtracted">
          The file is there, but was not analyzed.
        </p>
        <dl v-else-if="version.node">
          <dt>Kind</dt>
          <dd>{{ version.node.kind }}</dd>
          <template v-for="({ title, text, references }, i) in version.rows" :key="i">
            <dt>{{ title }}</dt>
            <dd>{{ text }}<ReferenceList :references="references" /></dd>
          </template>
          <template v-if="version.below.length > 0">
            <dt>Below it</dt>
            <dd><ReferenceList :references="version.below" /></dd>
          </template>
          <dt>Hash</dt>
          <dd>
            {{ version.node.hash }}
            <RouterLink :to="provenanceLink(version.node, selector, branch)"
              >Where else?</RouterLink
            >
          </dd>
        </dl>
      </section>
      <p>
        <RouterLink
          :to="timelineLink({ branch: branch || commits.target, ignoreCase }, selector, kind)"
          >Timeline</RouterLink
        >
      </p>
      <NButton
        v-for="resource in resources"
        :key="resource.rel!"
        size="small"
        @click="openResource(resource)"
      >
        {{ resource.title }}
      </NButton>
    </template>
  </NCard>
</template>

<style scoped>
.details {
  flex: 0 0 320px;
  position: sticky;
  top: 16px;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 12px;
}

a {
  color: #18794e;
}

h5 {
  margin: 8px 0 0;
  text-transform: uppercase;
  color: #6b7280;
}

dl,
p {
  margin: 0 0 12px;
}

dt {
  margin-top: 8px;
  font-size: 12px;
  color: #6b7280;
}

dd {
  margin: 0;
  font-family: monospace;
  overflow-wrap: anywhere;
}
</style>
