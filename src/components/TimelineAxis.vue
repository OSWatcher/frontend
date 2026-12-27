<script setup lang="ts">
import { computed, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import { extent, scaleUtc, utcDay } from 'd3'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { ChangeStatus } from '@/graphql-types'
import { ABSENT, UNKNOWN, versionColor, type Column, type Moment } from '@/resources/matrix'

/** The commits on their release dates. The shape says what happened, the colour which version it is. */
const props = defineProps<{
  columns: Column[]
  moments: Moment[]
  labels: string[]
  linkOf: (column: number) => RouteLocationRaw
}>()

const HEIGHT = 110
const LINE = 60
const MARGIN = 40

const box = useTemplateRef('box')
const width = ref(1000)
const observer = new ResizeObserver(([{ contentRect }]) => (width.value = contentRect.width))
watch(box, (element) => element && observer.observe(element))
onUnmounted(() => observer.disconnect())

const scale = computed(() => {
  const [from, to] = extent(props.columns, ({ date }) => new Date(date)) as [Date, Date]
  // One date alone has no width
  const domain = +from === +to ? [utcDay.offset(from, -30), utcDay.offset(to, 30)] : [from, to]
  return scaleUtc()
    .domain(domain)
    .range([MARGIN, Math.max(MARGIN + 1, width.value - MARGIN)])
})
const ticks = computed(() => {
  const format = scale.value.tickFormat()
  return scale.value.ticks(Math.max(2, width.value / 90)).map((date) => ({
    x: scale.value(date),
    text: format(date)
  }))
})

const marks = computed(() => {
  /** A text that would cover the one before it is left out: the list below has them all */
  let free = 0
  return props.moments
    .map((moment) => ({ ...moment, x: scale.value(new Date(props.columns[moment.column].date)) }))
    .sort((a, b) => a.x - b.x)
    .map(({ column, cell, status, x }) => {
      const isChange = status !== null && status !== ChangeStatus.Unchanged
      const text = isChange && cell >= 0 && x >= free ? props.labels[column].slice(0, 16) : ''
      if (text) free = x + text.length * 7 + 8
      return {
        column,
        x,
        text,
        isChange,
        isAbsent: cell === ABSENT,
        isUnknown: cell === UNKNOWN,
        fill: cell >= 0 ? versionColor(cell) : 'white',
        title: `${props.columns[column].name}: ${
          cell === UNKNOWN
            ? 'not analyzed'
            : cell === ABSENT
              ? 'not there'
              : props.labels[column] || 'there'
        }`
      }
    })
})
</script>

<template>
  <div ref="box">
    <svg :width="width" :height="HEIGHT" role="group" aria-label="Release dates">
      <line :x1="0" :x2="width" :y1="LINE" :y2="LINE" stroke="#9ca3af" />
      <g v-for="{ x, text } in ticks" :key="x" :transform="`translate(${x},${LINE})`">
        <line y1="14" y2="20" stroke="#9ca3af" />
        <text y="34" text-anchor="middle" class="tick">{{ text }}</text>
      </g>
      <RouterLink
        v-for="mark in marks"
        :key="mark.column"
        v-slot="{ href, navigate }"
        :to="linkOf(mark.column)"
        custom
      >
        <a :href="href" :aria-label="mark.title" @click="navigate">
          <g :transform="`translate(${mark.x},${LINE})`">
            <title>{{ mark.title }}</title>
            <path
              v-if="mark.isUnknown"
              d="M-5,-5L5,5M5,-5L-5,5"
              stroke="#6b7280"
              stroke-width="2"
            />
            <rect
              v-else-if="mark.isChange"
              x="-8"
              y="-8"
              width="16"
              height="16"
              transform="rotate(45)"
              :fill="mark.fill"
              :stroke-dasharray="mark.isAbsent ? '3 2' : undefined"
              stroke="#111827"
              stroke-width="1.5"
            />
            <circle v-else :r="mark.isAbsent ? 4 : 6" :fill="mark.fill" stroke="#6b7280" />
            <text v-if="mark.text" x="-8" y="-18" class="value">{{ mark.text }}</text>
          </g>
        </a>
      </RouterLink>
    </svg>
  </div>
</template>

<style scoped>
svg {
  display: block;
}

.tick {
  font-size: 11px;
  fill: #6b7280;
}

.value {
  font: 11px monospace;
  fill: #111827;
}
</style>
