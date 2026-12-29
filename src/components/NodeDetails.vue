<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { NAlert, NButton, NCard, NIcon, NSpin } from 'naive-ui'
import { CloseOutline } from '@vicons/ionicons5'
import { useAsync } from '@/composables/useAsync'
import { useInspectorRoute } from '@/composables/useInspectorRoute'
import {
  inspectLink,
  lifespansLink,
  provenanceLink,
  timelineLink
} from '@/composables/useSpanRoute'
import {
  ChildrenDocument,
  ReferencesDocument,
  ResolutionState,
  ResolveDocument,
  type ReferenceFieldsFragment
} from '@/graphql-types'
import { reveal } from '@/renderers'
import { inBase, query, type Commits } from '@/resources/api'
import type { Catalog, Entry, PropSpec } from '@/resources/catalog'
import { formatProp as format, propTitle, type PropFormatter } from '@/resources/format'
import {
  childSelector,
  collection,
  parentSelector,
  parseSelector,
  splitPath
} from '@/resources/selector'
import ReferenceList from './ReferenceList.vue'

/** All that is known about an item, in each commit: the selected one, or the container on screen. */
const props = defineProps<{
  catalog: Catalog
  commits: Commits
  selector: string
  kind: string
  branch: string
  ignoreCase: boolean
  closable: boolean
  formatProp?: PropFormatter
}>()
const { change, browse } = useInspectorRoute()

const names = computed(() => parseSelector(props.selector).names)
const name = computed(() => names.value.at(-1))
/** The others of this kind: with the same name in their values, when it is not the only one of its file */
const othersLink = (kind: string) =>
  props.catalog.propsOf([kind]).length > 0
    ? lifespansLink(kind, names.value.length > 1 ? name.value : '')
    : null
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

/** What a value leads to in its commit, when the manifest says that it is the name of something */
function linkOf(spec: PropSpec, value: unknown, commit: string, selector: string) {
  if (typeof value !== 'string' || !value) return null
  const { catalog, branch, ignoreCase } = props
  if (spec.format === 'path') {
    const path = splitPath(value).reduce(childSelector, '/')
    return inspectLink(commit, { branch, ignoreCase: true, ...reveal(catalog.root, path) })
  }
  if (spec.format === 'sibling') {
    const entry = catalog.entry(parseSelector(selector).rel)!
    const sibling = childSelector(parentSelector(selector), value)
    return inspectLink(commit, { branch, ignoreCase, ...reveal(entry, sibling) })
  }
  return null
}

interface Row {
  title: string
  text: string
  to?: RouteLocationRaw | null
  references: ReferenceFieldsFragment[]
}

/** What the node says, with what refers to it */
async function describe(
  node: { kind: string; hash: string; props: Record<string, unknown> },
  commit: string,
  selector: string
): Promise<{ rows: Row[]; below: ReferenceFieldsFragment[] }> {
  const [attributes, references] = await Promise.all([attributesOf(node), referencesOf(node)])
  return {
    rows: [
      ...props.catalog.propsOf([node.kind]).map((spec) => ({
        title: propTitle(spec.name),
        text: format(spec, node.props[spec.name], props.formatProp),
        to: linkOf(spec, node.props[spec.name], commit, selector),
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
  async ({ commits, selector, kind, ignoreCase }) => {
    const { base, target } = commits
    const places = [
      ...(base ? [{ commit: base, selector: inBase(commits, selector) }] : []),
      { commit: target, selector }
    ]
    const { resolve } = await query(ResolveDocument, {
      targets: places.map((place) => ({ ...place, kind: kind || null })),
      ignoreCase
    })
    return Promise.all(
      resolve.map(async ({ state, node }, i) => ({
        title: places.length > 1 ? ['Before', 'After'][i] : '',
        state,
        node,
        ...(node
          ? await describe(node, places[i].commit, places[i].selector)
          : { rows: [], below: [] })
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
        v-if="closable"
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
          <dd>
            {{ version.node.kind }}
            <RouterLink v-if="othersLink(version.node.kind)" :to="othersLink(version.node.kind)!"
              >Which others?</RouterLink
            >
          </dd>
          <template v-for="({ title, text, to, references }, i) in version.rows" :key="i">
            <dt>{{ title }}</dt>
            <dd>
              <RouterLink v-if="to" :to="to">{{ text }}</RouterLink>
              <template v-else>{{ text }}</template>
              <ReferenceList :references="references" />
            </dd>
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
