<script setup lang="ts">
import ResourceListing from '@/components/ResourceListing.vue'
import { useInspectorRoute } from '@/composables/useInspectorRoute'
import type { RendererProps } from '@/renderers'
import type { Row } from '@/resources/api'
import { relativeTo } from '@/resources/selector'
import StructPanel from './StructPanel.vue'

/** The list of the structs, and the C definition of the opened ones. */
defineProps<RendererProps>()
const { state, change } = useInspectorRoute()

const showHistory = ({ selector, kind }: Row) =>
  change({ select: relativeTo(state.value.at, selector), kind, history: true })
</script>

<template>
  <ResourceListing v-bind="$props">
    <template #panels="{ rows }: { rows: Row[] }">
      <StructPanel
        v-for="row in rows"
        :key="row.key"
        :catalog="catalog"
        :commits="commits"
        :struct="row"
        @history="showHistory"
      />
    </template>
  </ResourceListing>
</template>
