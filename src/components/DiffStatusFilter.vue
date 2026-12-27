<script setup lang="ts">
import { NButton, NButtonGroup } from 'naive-ui'
import { ChangeStatus } from '@/graphql-types'
import { CHANGE_STYLES } from '@/utils/changeStatus'

const CHANGES = [ChangeStatus.Added, ChangeStatus.Modified, ChangeStatus.Removed]

const selected = defineModel<ChangeStatus[]>({ required: true })

function toggle(status: ChangeStatus) {
  selected.value = CHANGES.filter((other) => selected.value.includes(other) !== (other === status))
}

function buttonStyle(status: ChangeStatus) {
  if (!selected.value.includes(status)) return {}
  const { background, color } = CHANGE_STYLES[status]
  return { backgroundColor: background, color }
}
</script>

<template>
  <NButtonGroup size="small">
    <NButton
      v-for="status in CHANGES"
      :key="status"
      :style="buttonStyle(status)"
      :title="`Only list what was ${CHANGE_STYLES[status].label.toLowerCase()}`"
      :aria-pressed="selected.includes(status)"
      @click="toggle(status)"
    >
      {{ CHANGE_STYLES[status].label }}
    </NButton>
  </NButtonGroup>
</template>
