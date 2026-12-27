<script setup lang="ts">
import { useRouter } from 'vue-router'
import ResourceListing from '@/components/ResourceListing.vue'
import { useInspectorRoute } from '@/composables/useInspectorRoute'
import type { RendererProps } from '@/renderers'
import type { Row } from '@/resources/api'
import { timelineLink } from '@/composables/useSpanRoute'
import StructPanel from './StructPanel.vue'

/** The list of the structs, and the C definition of the opened ones. */
const props = defineProps<RendererProps>()
const router = useRouter()
const { state } = useInspectorRoute()

function openTimeline({ selector, kind }: Row) {
  const { branch, ignoreCase } = state.value
  router.push(timelineLink({ branch: branch || props.commits.target, ignoreCase }, selector, kind))
}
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
        @timeline="openTimeline"
      />
    </template>
  </ResourceListing>
</template>
