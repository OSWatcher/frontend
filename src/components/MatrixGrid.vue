<script setup lang="ts">
import { computed, onUnmounted, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { ABSENT, UNKNOWN, runsOf, versionColor, type Column, type Line } from '@/resources/matrix'

/**
 * Rows × commits. The neighbours that are the same are drawn as one bar, so a change is a gap, not
 * only another colour. Only the rows on screen are in the page.
 */
const props = defineProps<{
  columns: Column[]
  lines: Line[]
  /** `room` is how many characters can be seen */
  labelOf: (line: Line, version: number, room?: number) => string
}>()
const emit = defineEmits<{
  openCell: [line: Line, column: number]
  openColumn: [column: number]
  /** The rows on screen */
  visible: [lines: Line[]]
  /** The last rows are near */
  end: []
}>()

const ROW = 30
const MARGIN = 8

const viewport = useTemplateRef('viewport')
const top = ref(0)
const height = ref(600)
const width = ref(1400)
const observer = new ResizeObserver(([{ contentRect }]) => {
  height.value = contentRect.height
  width.value = contentRect.width
})
watch(viewport, (element) => element && observer.observe(element))
onUnmounted(() => observer.disconnect())

const first = computed(() => Math.max(0, Math.floor(top.value / ROW) - MARGIN))
const shown = computed(() =>
  props.lines.slice(first.value, first.value + Math.ceil(height.value / ROW) + 2 * MARGIN)
)
watch(
  shown,
  (lines) => {
    emit('visible', lines)
    if (first.value + lines.length >= props.lines.length) emit('end')
  },
  { immediate: true }
)
// Another list starts from its top
watch(
  () => props.lines[0],
  () => viewport.value && (viewport.value.scrollTop = 0)
)

const isWide = computed(() => props.columns.length <= 8)
const NAMES = 250
const narrowest = computed(() => (isWide.value ? 120 : 34))
const template = computed(
  () => `${NAMES}px repeat(${props.columns.length}, minmax(${narrowest.value}px, 1fr))`
)
const columnWidth = computed(() =>
  Math.max(narrowest.value, (width.value - NAMES) / props.columns.length)
)
const CHARACTER = 5.9
const roomIn = (length: number) => Math.floor((columnWidth.value * length - 5) / CHARACTER)

const bars = (line: Line) =>
  runsOf(line.cells)
    .filter(({ cell }) => cell !== ABSENT)
    .map(({ start, length, cell }) => {
      const label = cell === UNKNOWN ? '' : props.labelOf(line, cell, roomIn(length))
      const from = props.columns[start].name
      const to = props.columns[start + length - 1].name
      const place = length === 1 ? from : `${from} to ${to}`
      const text = cell === UNKNOWN ? 'not analyzed' : props.labelOf(line, cell) || 'the same'
      return {
        start,
        length,
        label,
        description: `${place}: ${text}`,
        class: cell === UNKNOWN ? 'bar unknown' : 'bar',
        style: {
          gridColumn: `${start + 2} / span ${length}`,
          background: cell === UNKNOWN ? undefined : versionColor(cell)
        }
      }
    })

/** The cell under the mouse */
const hovered = shallowRef<{ line: Line; column: number; x: number; y: number } | null>(null)

function cellAt(event: MouseEvent) {
  const row = (event.target as Element).closest<HTMLElement>('[data-row]')
  const names = row?.firstElementChild
  if (!row || !names || names.contains(event.target as Node)) return null
  // The names stick to the left, but the row starts before them when it is scrolled
  const { left, right } = row.getBoundingClientRect()
  const start = left + names.getBoundingClientRect().width
  const line = props.lines[Number(row.dataset.row)]
  const column = Math.floor(((event.clientX - start) / (right - start)) * props.columns.length)
  return line && column >= 0 && column < props.columns.length ? { line, column } : null
}

function onMove(event: MouseEvent) {
  const cell = cellAt(event)
  hovered.value = cell && { ...cell, x: event.clientX, y: event.clientY }
}

function onClick(event: MouseEvent) {
  const cell = cellAt(event)
  if (cell && cell.line.cells[cell.column] >= 0) emit('openCell', cell.line, cell.column)
}

const tooltipStyle = computed(() => {
  const { x, y } = hovered.value!
  const isRight = x > window.innerWidth / 2
  const isLow = y > window.innerHeight / 2
  return {
    left: isRight ? undefined : `${x + 14}px`,
    right: isRight ? `${window.innerWidth - x + 14}px` : undefined,
    top: isLow ? undefined : `${y + 14}px`,
    bottom: isLow ? `${window.innerHeight - y + 14}px` : undefined
  }
})
</script>

<template>
  <div
    ref="viewport"
    class="matrix"
    tabindex="0"
    aria-label="Matrix"
    @scroll="(top = ($event.target as HTMLElement).scrollTop), (hovered = null)"
    @mouseleave="hovered = null"
  >
    <div class="line head" :style="{ gridTemplateColumns: template }">
      <div class="line-name"><slot name="corner" /></div>
      <button
        v-for="(column, i) in columns"
        :key="column.hash"
        class="column"
        :class="{ narrow: !isWide }"
        :title="`Open ${column.name}, ${column.date.slice(0, 10)}`"
        @click="emit('openColumn', i)"
      >
        <span>{{ column.name }}</span>
      </button>
    </div>
    <div :style="{ height: `${lines.length * ROW}px` }" @mousemove="onMove" @click="onClick">
      <div :style="{ transform: `translateY(${first * ROW}px)` }">
        <div
          v-for="(line, i) in shown"
          :key="first + i"
          class="line"
          :data-row="first + i"
          :style="{ gridTemplateColumns: template }"
        >
          <div class="line-name"><slot name="name" :line="line" /></div>
          <div
            v-for="bar in bars(line)"
            :key="bar.start"
            role="img"
            :class="bar.class"
            :style="bar.style"
            :aria-label="bar.description"
          >
            {{ bar.label }}
          </div>
        </div>
      </div>
    </div>
    <div v-if="hovered" class="tooltip" :style="tooltipStyle">
      <slot name="tooltip" :line="hovered.line" :column="hovered.column" />
    </div>
  </div>
</template>

<style scoped>
.matrix {
  position: relative;
  max-height: 70vh;
  overflow: auto;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

.line {
  display: grid;
  align-items: center;
  box-sizing: border-box;
  height: 30px;
  min-width: min-content;
  border-bottom: 1px solid #f3f4f6;
}

.line:not(.head):hover {
  background: #f3f4f6;
}

.line-name {
  position: sticky;
  left: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  align-self: stretch;
  box-sizing: border-box;
  gap: 4px;
  min-width: 0;
  padding: 0 8px;
  overflow: hidden;
  background: white;
  border-right: 1px solid #e5e7eb;
}

.line:hover .line-name {
  background: inherit;
}

.head {
  position: sticky;
  top: 0;
  z-index: 2;
  height: auto;
  background: white;
  border-bottom: 1px solid #d1d5db;
}

.column {
  align-self: end;
  padding: 8px 4px;
  overflow: hidden;
  border: 0;
  background: none;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.column.narrow span {
  max-height: 170px;
  overflow: hidden;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  white-space: nowrap;
}

.column:hover {
  text-decoration: underline;
}

.bar {
  grid-row: 1;
  box-sizing: border-box;
  height: 22px;
  margin: 0 1px;
  padding: 0 1px 0 2px;
  overflow: hidden;
  border: 1px solid rgb(0 0 0 / 35%);
  border-radius: 5px;
  font:
    10.5px/20px 'SF Mono',
    Consolas,
    monospace;
  letter-spacing: -0.4px;
  color: #111827;
  white-space: nowrap;
  cursor: pointer;
}

.unknown {
  background: repeating-linear-gradient(45deg, #fff 0 4px, #9ca3af 4px 6px);
  cursor: default;
}

.tooltip {
  position: fixed;
  z-index: 10;
  max-width: 420px;
  padding: 8px 12px;
  background: #1f2937;
  border-radius: 6px;
  font-size: 12px;
  color: white;
  overflow-wrap: anywhere;
  pointer-events: none;
}
</style>
