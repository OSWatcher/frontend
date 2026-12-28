<script setup lang="ts">
import { computed, ref } from 'vue'
import { NSelect, NTag } from 'naive-ui'
import { useAsync } from '@/composables/useAsync'
import type { Filter } from '@/composables/useSpanRoute'
import { CensusDocument, type CensusQueryVariables } from '@/graphql-types'
import { query } from '@/resources/api'
import type { PropSpec } from '@/resources/catalog'
import { seriesOf } from '@/resources/census'
import { propTitle } from '@/resources/format'

/** Which items are counted: the ones that have all these values. */
const props = defineProps<{
  where: Filter[]
  /** What is counted, to find the values of a property in it */
  census: CensusQueryVariables
  specs: PropSpec[]
  labelOf: (spec: PropSpec | undefined, value: string | null) => string
}>()
const emit = defineEmits<{ change: [where: Filter[]] }>()

const specOf = (prop: string) => props.specs.find(({ name }) => name === prop)
const label = ({ prop, value }: Filter) =>
  `${propTitle(prop)}: ${props.labelOf(specOf(prop), value)}`

/** The filter being added has no value yet */
const prop = ref<string | null>(null)
const propOptions = computed(() =>
  props.specs.map(({ name }) => ({ label: propTitle(name), value: name }))
)
const { data: values, error } = useAsync(
  () => {
    const { of, ...span } = props.census
    return prop.value === null ? null : { of: { ...of, path: [], prop: prop.value }, ...span }
  },
  async (variables) => {
    const { census } = await query(CensusDocument, variables)
    return seriesOf(census).flatMap((series) =>
      series.members.length > 0 ? series.members : [series]
    )
  }
)
const valueOptions = computed(
  () =>
    values.value?.map(({ key, value }) => ({
      label: props.labelOf(specOf(prop.value!), value),
      value: key
    })) ?? []
)

function add(chosen: string) {
  const { value } = values.value!.find(({ key }) => key === chosen)!
  emit('change', [...props.where, { prop: prop.value!, value }])
  prop.value = null
}
</script>

<template>
  <div class="filters">
    <template v-if="where.length > 0">Only</template>
    <NTag
      v-for="(filter, i) in where"
      :key="i"
      closable
      @close="
        emit(
          'change',
          where.filter((other) => other !== filter)
        )
      "
      >{{ label(filter) }}</NTag
    >
    <NSelect
      v-model:value="prop"
      class="filter-prop"
      :options="propOptions"
      placeholder="Add a filter"
      size="small"
      filterable
      clearable
    />
    <NSelect
      v-if="prop !== null"
      class="filter-value"
      :value="null"
      :options="valueOptions"
      :loading="!values && !error"
      :status="error ? 'error' : undefined"
      :placeholder="error || 'Value'"
      size="small"
      filterable
      @update:value="add"
    />
  </div>
</template>

<style scoped>
.filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.filter-prop {
  width: 140px;
}

.filter-value {
  width: 220px;
}
</style>
