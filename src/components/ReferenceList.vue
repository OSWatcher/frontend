<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { timelineLink } from '@/composables/useSpanRoute'
import type { ReferenceFieldsFragment } from '@/graphql-types'

/** Since when other nodes refer to one: to a property of it, or to something below it. */
defineProps<{ references: ReferenceFieldsFragment[] }>()

const day = (date: string) => date.slice(0, 10)
/** The life of what refers to it, in the branch that had it first */
const linkOf = ({ first, branch, targetKind }: ReferenceFieldsFragment) =>
  timelineLink({ branch }, first.selector, targetKind)
</script>

<template>
  <ul v-if="references.length > 0">
    <li
      v-for="(reference, i) in references"
      :key="i"
      :class="{ over: !reference.current, neutral: reference.tone === 'neutral' }"
    >
      <span v-if="reference.names.length > 0">{{ reference.names.join('/') }}: </span>
      <strong>{{ reference.title }}</strong> since {{ day(reference.first.commit.date) }}
      <template v-if="!reference.current">
        to {{ day(reference.last.commit.date) }}, no longer
      </template>
      (<RouterLink :to="linkOf(reference)" :title="reference.branch">{{
        reference.first.commit.name
      }}</RouterLink
      >)
    </li>
  </ul>
</template>

<style scoped>
ul {
  margin: 2px 0 0;
  padding: 0;
  list-style: none;
}

li {
  font-family: sans-serif;
  color: #991b1b;
}

.neutral {
  color: #374151;
}

.over {
  color: #6b7280;
}

a {
  color: #18794e;
}
</style>
