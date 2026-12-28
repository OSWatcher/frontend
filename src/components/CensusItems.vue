<script setup lang="ts">
import { computed } from 'vue'
import { NAlert, NButton, NEmpty, NSpin } from 'naive-ui'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { usePages } from '@/composables/usePages'
import { useSpanRoute } from '@/composables/useSpanRoute'
import { CensusChangesDocument, CensusItemsDocument, type CensusInput } from '@/graphql-types'
import { query } from '@/resources/api'
import { placeOf } from '@/resources/census'

/** The items behind one number, or the ones that changed between two commits. */
const props = defineProps<{
  of: CensusInput
  title: string
  empty: string
  labelOf: (value: string | null) => string
  linkOf: (selector: string) => RouteLocationRaw
}>()

const PAGE = 200
const { state, change } = useSpanRoute()

const { pages, loading, error, count, next, reload } = usePages(
  () => {
    const { cell, base, target, change: only } = state.value
    return { of: props.of, cell, base, target, only }
  },
  async (
    { of, cell, base, target, only },
    first,
    after
  ): Promise<{
    next?: string | null
    items: { selector: string; from?: string | null; to?: string | null }[]
  }> =>
    cell
      ? (await query(CensusItemsDocument, { of, ...cell, first, after })).censusItems
      : (await query(CensusChangesDocument, { of, base, target, only, first, after }))
          .censusChanges,
  ({ items }) => items.length,
  () => state.value.rows || PAGE
)

const items = computed(() =>
  pages.value.flatMap(({ items }) => items.map((item) => ({ ...item, ...placeOf(item.selector) })))
)
/** The same for all of them, it tells nothing */
const isNamed = computed(() => items.value.some(({ name }) => name !== items.value[0].name))
</script>

<template>
  <section>
    <header>
      <h3>{{ title }}</h3>
      <slot />
    </header>
    <p v-if="!state.cell">
      Only what is at the same path in both is compared, also through a directory that is now a link
      to another one. A file that was renamed is not listed.
    </p>
    <NAlert v-if="error" type="error" title="The list could not be loaded">
      {{ error }} <NButton size="tiny" @click="reload">Retry</NButton>
    </NAlert>
    <NEmpty v-else-if="!loading && count === 0" class="empty" :description="empty" />
    <ol v-else>
      <li v-for="(item, i) in items" :key="i">
        <RouterLink class="path" :to="linkOf(item.selector)">{{
          item.file ?? item.name
        }}</RouterLink>
        <span v-if="item.file && isNamed" class="name">{{ item.name }}</span>
        <span v-if="!state.cell" class="change">
          {{ labelOf(item.from ?? null) }} → {{ labelOf(item.to ?? null) }}
        </span>
      </li>
    </ol>
    <footer v-if="loading || next">
      <NSpin v-if="loading" :size="16" />
      <template v-else>
        First {{ count.toLocaleString('en') }}
        <NButton size="small" @click="change({ rows: count + PAGE }, { replace: true })">
          Load {{ PAGE }} more
        </NButton>
      </template>
    </footer>
  </section>
</template>

<style scoped>
section {
  padding: 12px 16px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

header,
footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

h3 {
  flex: 1;
  margin: 0;
  font-size: 15px;
}

p {
  margin: 4px 0 0;
  font-size: 13px;
  color: #6b7280;
}

ol {
  max-height: 420px;
  margin: 8px 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

li {
  display: flex;
  gap: 12px;
  padding: 5px 0;
  border-top: 1px solid #f3f4f6;
  font-size: 13px;
}

.path {
  font-family: monospace;
  color: #18794e;
  overflow-wrap: anywhere;
}

.name {
  color: #6b7280;
}

.change {
  margin-left: auto;
  white-space: nowrap;
}

.empty {
  padding: 24px;
}
</style>
