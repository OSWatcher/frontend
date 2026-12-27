<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { ABSENT, UNKNOWN, runsOf, versionColor, type Column, type Line } from '@/resources/matrix'

/**
 * Rows × commits. The neighbours that are the same are drawn as one bar, so a change is a gap, not
 * only another colour. Only the rows on screen are in the page.
 *
 * The focus stays on the grid. The arrows move the active cell, which `aria-activedescendant` announces.
 */
const props = defineProps<{
  columns: Column[]
  lines: Line[]
  /** `room` is how many characters can be seen */
  labelOf: (line: Line, version: number, room?: number) => string
  /** All that is known about a cell */
  explain: (line: Line, column: number) => string[]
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
  () => {
    active.value = null
    if (viewport.value) viewport.value.scrollTop = 0
  }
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

interface Tip {
  line: Line
  column: number
  x: number
  y: number
}
/** The cell under the mouse */
const hovered = shallowRef<Tip | null>(null)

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
  // Scrolling under a still mouse also sends this event
  if (activeTip.value && !event.movementX && !event.movementY) return
  activeTip.value = null
  const cell = cellAt(event)
  hovered.value = cell && { ...cell, x: event.clientX, y: event.clientY }
}

function onClick(event: MouseEvent) {
  const cell = cellAt(event)
  if (cell && cell.line.cells[cell.column] >= 0) emit('openCell', cell.line, cell.column)
}

// ===================================================================
// KEYBOARD
// ===================================================================

const id = useId()
const active = ref<{ row: number; column: number } | null>(null)
const activeCell = useTemplateRef<HTMLElement[]>('activeCell')
/** What the active cell is, next to it: the same as for the mouse */
const activeTip = shallowRef<Tip | null>(null)
const isActiveShown = computed(
  () =>
    active.value !== null &&
    active.value.row >= first.value &&
    active.value.row < first.value + shown.value.length
)
const titleOf = (column: number) => {
  const { name, date } = props.columns[column]
  return `${name}, ${date.slice(0, 10)}`
}

function showActiveTip() {
  const box = activeCell.value?.[0]?.getBoundingClientRect()
  const { row, column } = active.value ?? { row: -1, column: 0 }
  activeTip.value = box
    ? { line: props.lines[row], column, x: box.right - 10, y: box.bottom }
    : null
}

async function moveTo(row: number, column: number) {
  const element = viewport.value
  if (!element || props.lines.length === 0) return
  const clamp = (value: number, count: number) => Math.min(Math.max(value, 0), count - 1)
  row = clamp(row, props.lines.length)
  column = clamp(column, props.columns.length)
  active.value = { row, column }

  // The head and the names cover what is under them
  const head = element.firstElementChild!.clientHeight
  const highest = head + (row + 1) * ROW - element.clientHeight
  const leftmost = NAMES + (column + 1) * columnWidth.value - element.clientWidth
  element.scrollTop = Math.min(row * ROW, Math.max(element.scrollTop, highest))
  element.scrollLeft = Math.min(column * columnWidth.value, Math.max(element.scrollLeft, leftmost))
  // The event comes later, but the row must be there to be announced
  top.value = element.scrollTop
  hovered.value = null
  await nextTick()
  showActiveTip()
}

/** Where the keyboard starts: the first thing on screen */
function start() {
  if (active.value) return
  const row = Math.ceil(top.value / ROW)
  const column = props.lines[row]?.cells.findIndex((cell) => cell !== ABSENT) ?? 0
  moveTo(row, column)
}

function onKeydown(event: KeyboardEvent) {
  // The links in the grid have their own keys
  if (event.target !== viewport.value || event.altKey || event.metaKey) return
  const { row, column } = active.value ?? { row: 0, column: 0 }
  const page = Math.max(1, Math.floor(height.value / ROW) - 6)
  const moves: Record<string, [number, number]> = {
    ArrowUp: [row - 1, column],
    ArrowDown: [row + 1, column],
    ArrowLeft: [row, column - 1],
    ArrowRight: [row, column + 1],
    PageUp: [row - page, column],
    PageDown: [row + page, column],
    Home: [event.ctrlKey ? 0 : row, 0],
    End: [event.ctrlKey ? props.lines.length : row, props.columns.length]
  }
  if (event.key in moves) {
    event.preventDefault()
    moveTo(...moves[event.key])
  } else if (event.key === 'Enter' && active.value) {
    event.preventDefault()
    const line = props.lines[row]
    if (line.cells[column] >= 0) emit('openCell', line, column)
  } else if (event.key === 'Escape') {
    activeTip.value = null
  }
}

function onScroll() {
  top.value = viewport.value!.scrollTop
  hovered.value = null
  if (activeTip.value) nextTick(showActiveTip)
}

const tip = computed(() => activeTip.value ?? hovered.value)
const tooltipStyle = computed(() => {
  const { x, y } = tip.value!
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
    role="grid"
    aria-label="Matrix: the arrows move from cell to cell, Enter opens one"
    aria-readonly="true"
    :aria-rowcount="lines.length + 1"
    :aria-colcount="columns.length + 1"
    :aria-activedescendant="isActiveShown ? `${id}-${active!.row}-${active!.column}` : undefined"
    @focus="start"
    @blur="activeTip = null"
    @keydown="onKeydown"
    @scroll="onScroll"
    @mouseleave="hovered = null"
  >
    <div class="line head" role="row" aria-rowindex="1" :style="{ gridTemplateColumns: template }">
      <div class="line-name" role="columnheader"><slot name="corner" /></div>
      <div
        v-for="(column, i) in columns"
        :key="column.hash"
        class="column"
        :class="{ narrow: !isWide }"
        role="columnheader"
      >
        <button :title="`Open ${titleOf(i)}`" @click="emit('openColumn', i)">
          {{ column.name }}
        </button>
      </div>
    </div>
    <div
      role="rowgroup"
      :style="{ height: `${lines.length * ROW}px` }"
      @mousemove="onMove"
      @click="onClick"
    >
      <div role="presentation" :style="{ transform: `translateY(${first * ROW}px)` }">
        <div
          v-for="(line, i) in shown"
          :key="first + i"
          class="line"
          role="row"
          :aria-rowindex="first + i + 2"
          :data-row="first + i"
          :style="{ gridTemplateColumns: template }"
        >
          <div class="line-name" role="rowheader"><slot name="name" :line="line" /></div>
          <div
            v-for="bar in bars(line)"
            :key="bar.start"
            role="gridcell"
            :aria-colindex="bar.start + 2"
            :aria-colspan="bar.length"
            :class="bar.class"
            :style="bar.style"
            :aria-label="bar.description"
          >
            {{ bar.label }}
          </div>
          <div
            v-if="active?.row === first + i"
            :id="`${id}-${active.row}-${active.column}`"
            :key="`active ${active.column}`"
            ref="activeCell"
            class="active-cell"
            role="gridcell"
            aria-selected="true"
            :aria-colindex="active.column + 2"
            :aria-label="
              [line.name, titleOf(active.column), ...explain(line, active.column)].join(', ')
            "
            :style="{ gridColumn: active.column + 2 }"
          />
        </div>
      </div>
    </div>
    <div v-if="tip" class="tooltip" role="presentation" :style="tooltipStyle">
      <strong>{{ tip.line.name }}</strong>
      <div>{{ titleOf(tip.column) }}</div>
      <div v-for="text in explain(tip.line, tip.column)" :key="text">{{ text }}</div>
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
  display: flex;
  align-self: end;
  justify-content: center;
}

.column button {
  padding: 8px 4px;
  overflow: hidden;
  border: 0;
  background: none;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.column.narrow button {
  max-height: 186px;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  white-space: nowrap;
}

.column button:hover {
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

.active-cell {
  z-index: 0;
  grid-row: 1;
  align-self: stretch;
  border-radius: 6px;
  pointer-events: none;
}

.matrix:focus {
  border-color: #1d4ed8;
  outline: none;
}

.matrix:focus .active-cell {
  outline: 3px solid #1d4ed8;
  outline-offset: -2px;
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
