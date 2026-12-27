<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { NAlert, NButton, NCard, NIcon, NSpin } from 'naive-ui'
import { CloseOutline } from '@vicons/ionicons5'
import { useAsync } from '@/composables/useAsync'
import { useInspectorRoute } from '@/composables/useInspectorRoute'
import { provenanceLink, timelineLink } from '@/composables/useSpanRoute'
import { ChildrenDocument, ResolutionState, ResolveDocument } from '@/graphql-types'
import { query, type Commits } from '@/resources/api'
import type { Catalog, Entry } from '@/resources/catalog'
import { formatProp as format, propTitle, type PropFormatter } from '@/resources/format'
import { collection, parseSelector } from '@/resources/selector'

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

async function attributesOf(node: { kind: string; hash: string }, rels: string[]) {
  const attributes = props.catalog.entries.filter(
    ({ rel, display }) => rel && !display && rels.includes(rel)
  )
  return Promise.all(
    attributes.map(async ({ rel, title }) => {
      const { children } = await query(ChildrenDocument, {
        of: { kind: node.kind, hash: node.hash },
        rel,
        first: MAX_ATTRIBUTES,
        withTotal: false
      })
      const texts = children!.items.map(({ name, node }) =>
        [name, ...Object.values(node.props)].filter(Boolean).join(' ')
      )
      return { title, text: texts.join(', ') }
    })
  )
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
        props: node
          ? props.catalog.propsOf([node.kind]).map((spec) => ({
              title: propTitle(spec.name),
              text: format(spec, node.props[spec.name], props.formatProp)
            }))
          : [],
        attributes: node ? await attributesOf(node, node.entryPoints) : []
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
          <template
            v-for="{ title, text } in [...version.props, ...version.attributes]"
            :key="title"
          >
            <dt>{{ title }}</dt>
            <dd>{{ text }}</dd>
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
