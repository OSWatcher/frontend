<script setup lang="ts">
import { computed } from 'vue'
import { max, scaleLinear } from 'd3'
import type { Cell } from '@/composables/useSpanRoute'
import { formatShare, layersOf, type CensusColumn, type Series } from '@/resources/census'

/** Stacked bars, on top of the table of their numbers: the rows of the table are the legend. */
const props = defineProps<{
  columns: CensusColumn[]
  /** The layers of the bars, from the bottom to the top */
  drawn: Series[]
  /** More rows for the table, behind the layer of the others */
  others: Series[]
  shares: boolean
  showOthers: boolean
  selected: Cell | null
  labelOf: (value: string | null) => string
}>()
const emit = defineEmits<{ select: [cell: Cell]; toggleOthers: [] }>()

const HEIGHT = 260
const TOP = 10

const scale = computed(() => {
  const highest = props.shares ? 1 : max(props.columns, ({ total }) => total) || 1
  const y = scaleLinear([0, highest], [HEIGHT, TOP])
  return props.shares ? y : y.nice(5)
})
const ticks = computed(() =>
  scale.value
    .ticks(5)
    .filter(Number.isInteger)
    .concat(props.shares ? [0.25, 0.5, 0.75] : [])
    .map((tick) => ({
      y: scale.value(tick),
      text: props.shares ? `${tick * 100}%` : tick.toLocaleString('en')
    }))
)

const byKey = computed(() => new Map(props.drawn.map((series) => [series.key, series])))
const bars = computed(() =>
  layersOf(props.columns, props.drawn, props.shares).map((layers) =>
    layers.map(({ series: key, from, to }) => ({
      series: byKey.value.get(key)!,
      y: scale.value(to),
      height: scale.value(from) - scale.value(to)
    }))
  )
)

const nameOf = (series: Series) =>
  series.isOthers ? `${props.others.length} other values` : props.labelOf(series.value)
const isSelected = (series: Series, column: number) =>
  !series.isOthers &&
  props.selected?.commit === props.columns[column].commit.hash &&
  props.selected.value === series.value
const select = (series: Series, column: number) =>
  series.isOthers
    ? props.showOthers || emit('toggleOthers')
    : emit('select', { commit: props.columns[column].commit.hash, value: series.value })

const numberOf = ({ counts }: Series, column: number, shares = props.shares) =>
  shares
    ? formatShare(counts[column], props.columns[column].total)
    : counts[column].toLocaleString('en')
const describe = (series: Series, column: number) =>
  `${nameOf(series)} in ${props.columns[column].commit.name}: ${numberOf(series, column, false)} of ${props.columns[column].total.toLocaleString('en')} (${numberOf(series, column, true)})`

const rows = computed(() =>
  props.drawn.flatMap((series) =>
    series.isOthers && props.showOthers ? [series, ...props.others] : [series]
  )
)
/** Wide enough for the numbers, and few bars do not become walls */
const width = computed(() => `${Math.max(58, Math.min(130, 1100 / props.columns.length))}px`)
</script>

<template>
  <div class="scroll" tabindex="0" role="region" aria-label="Chart and numbers">
    <table>
      <thead>
        <tr class="bars" aria-hidden="true">
          <th class="side">
            <svg :height="HEIGHT + 1" width="100%">
              <text
                v-for="{ y, text } in ticks"
                :key="text"
                x="100%"
                dx="-8"
                :y="Math.min(y + 4, HEIGHT)"
              >
                {{ text }}
              </text>
            </svg>
          </th>
          <td
            v-for="(layers, column) in bars"
            :key="columns[column].commit.hash"
            :style="{ width }"
          >
            <svg :height="HEIGHT + 1" :style="{ width }">
              <line
                v-for="{ y, text } in ticks"
                :key="text"
                x1="0"
                x2="100%"
                :y1="y + 0.5"
                :y2="y + 0.5"
              />
              <rect
                v-for="{ series, y, height } in layers"
                :key="series.key"
                class="segment"
                :class="{ gap: series.color === null, selected: isSelected(series, column) }"
                x="14%"
                width="72%"
                :y="y + 0.5"
                :height="height"
                :fill="series.color ?? 'white'"
                @click="select(series, column)"
              >
                <title>{{ describe(series, column) }}</title>
              </rect>
            </svg>
          </td>
        </tr>
        <tr class="names">
          <th class="side"><slot name="corner" /></th>
          <th v-for="{ commit } in columns" :key="commit.hash" scope="col">
            <span :title="`${commit.name}, ${commit.date.slice(0, 10)}`">{{ commit.name }}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="series in rows" :key="series.key">
          <th class="side" scope="row">
            <span class="value" :title="nameOf(series)">
              <i
                class="swatch"
                :class="{ gap: series.color === null }"
                :style="{ background: series.color ?? 'white' }"
              />
              <button
                v-if="series.isOthers"
                class="others"
                :aria-expanded="showOthers"
                @click="emit('toggleOthers')"
              >
                {{ nameOf(series) }}
              </button>
              <template v-else>{{ nameOf(series) }}</template>
            </span>
          </th>
          <td v-for="(count, column) in series.counts" :key="columns[column].commit.hash">
            <button
              v-if="count > 0 && !series.isOthers"
              class="number"
              :class="{ selected: isSelected(series, column) }"
              :aria-label="describe(series, column)"
              @click="select(series, column)"
            >
              {{ numberOf(series, column) }}
            </button>
            <span v-else class="number" :class="{ zero: count === 0 }">{{
              numberOf(series, column) || '–'
            }}</span>
          </td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <th class="side" scope="row">All</th>
          <td v-for="{ commit, total } in columns" :key="commit.hash">
            <span class="number">{{ total.toLocaleString('en') }}</span>
          </td>
        </tr>
      </tfoot>
    </table>
  </div>
</template>

<style scoped>
.scroll {
  align-self: flex-start;
  box-sizing: border-box;
  max-width: 100%;
  overflow-x: auto;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

table {
  border-spacing: 0;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

th,
td {
  padding: 0;
  text-align: center;
}

.side {
  position: sticky;
  left: 0;
  z-index: 1;
  box-sizing: border-box;
  width: 220px;
  min-width: 220px;
  padding: 0 12px;
  background: white;
  font-weight: 400;
  text-align: left;
}

.bars .side {
  padding: 0;
}

svg {
  display: block;
  overflow: visible;
}

text {
  font-size: 11px;
  text-anchor: end;
  fill: #6b7280;
}

line {
  stroke: #e5e7eb;
}

.segment {
  stroke: rgb(0 0 0 / 35%);
  cursor: pointer;
}

.segment.gap {
  stroke: #6b7280;
  stroke-dasharray: 2 2;
}

.segment:hover {
  filter: brightness(0.93);
}

.segment.selected {
  stroke: #1d4ed8;
  stroke-width: 3;
  stroke-dasharray: none;
}

.names th {
  height: 1px;
  vertical-align: top;
  border-bottom: 1px solid #d1d5db;
  font-weight: 400;
}

.names th:not(.side) span {
  display: inline-block;
  max-height: 150px;
  padding: 8px 0;
  overflow: hidden;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  white-space: nowrap;
}

tbody tr:hover > * {
  background: #f3f4f6;
}

tbody th,
tbody td {
  border-bottom: 1px solid #f3f4f6;
}

.value {
  display: block;
  max-width: 196px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.swatch {
  display: inline-block;
  box-sizing: border-box;
  width: 22px;
  height: 14px;
  margin-right: 8px;
  vertical-align: -2px;
  border: 1px solid rgb(0 0 0 / 35%);
  border-radius: 4px;
}

.swatch.gap {
  border-style: dotted;
}

button {
  border: 0;
  background: none;
  font: inherit;
  color: #18794e;
  cursor: pointer;
}

button:hover {
  text-decoration: underline;
}

.others {
  padding: 0;
}

.number {
  display: block;
  box-sizing: border-box;
  width: 100%;
  padding: 6px 2px;
}

.number.selected {
  background: #dbeafe;
}

.number.zero {
  color: #9ca3af;
}

tfoot .side,
tfoot td {
  height: 30px;
  font-weight: 600;
}
</style>
