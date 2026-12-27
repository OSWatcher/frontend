<script setup lang="ts">
import { computed, onBeforeUnmount } from 'vue'
import { NAlert, NButton, NSpin } from 'naive-ui'
import { VueMonacoDiffEditor, VueMonacoEditor } from '@guolao/vue-monaco-editor'
import * as monaco from 'monaco-editor'
import { ChangeStatus } from '@/graphql-types'
import { useAsync } from '@/composables/useAsync'
import { MAX_PAGE, listRows, type Commits, type Row } from '@/resources/api'
import type { Catalog } from '@/resources/catalog'
import { structCode, type StructCode } from './structCode'

/** The C definition of a struct, or the diff of its two versions. */
const props = defineProps<{ catalog: Catalog; commits: Commits; struct: Row }>()
const emit = defineEmits<{ timeline: [field: Row] }>()

const { data, error, reload } = useAsync(
  () => props.struct,
  (struct) =>
    listRows(props.catalog, props.commits, struct, {
      first: MAX_PAGE,
      status: Object.values(ChangeStatus)
    })
)

const code = (side: 'before' | 'after') =>
  structCode(props.struct.name, props.struct[side], data.value?.rows ?? [], side)
const before = computed(() => code('before'))
const after = computed(() => code('after'))

const LINE_HEIGHT = 20
const height = computed(() => {
  const lines = [before.value, after.value].map(({ code }) => code.split('\n').length)
  return `${Math.min(500, Math.max(150, Math.max(...lines) * LINE_HEIGHT + 40))}px`
})

const options = {
  readOnly: true,
  glyphMargin: true,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  automaticLayout: true,
  lineHeight: LINE_HEIGHT,
  fontSize: 13,
  fontFamily: 'Fira Code, Consolas, monospace',
  padding: { top: 8, bottom: 8 }
}

/** A button in the margin of each field, for its timeline. */
function addTimelineButtons(editor: monaco.editor.ICodeEditor, { fields }: StructCode) {
  editor.updateOptions({ glyphMargin: true })
  editor.createDecorationsCollection(
    [...fields].map(([line, { name }]) => ({
      range: new monaco.Range(line, 1, line, 1),
      options: {
        glyphMarginClassName: 'field-timeline',
        glyphMarginHoverMessage: { value: `Timeline of \`${name}\`` }
      }
    }))
  )
  editor.onMouseDown(({ target }) => {
    const field = fields.get(target.position?.lineNumber ?? 0)
    if (field && target.type === monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN) {
      emit('timeline', field)
    }
  })
}

let releaseModels = () => {}
onBeforeUnmount(() => releaseModels())

function onDiffMount(editor: monaco.editor.IStandaloneDiffEditor) {
  // The wrapper disposes of the models while the editor still uses them, which throws
  releaseModels = () => {
    const model = editor.getModel()
    editor.setModel(null)
    model?.original.dispose()
    model?.modified.dispose()
  }
  addTimelineButtons(editor.getOriginalEditor(), before.value)
  addTimelineButtons(editor.getModifiedEditor(), after.value)
}
</script>

<template>
  <section class="struct-panel">
    <h4>{{ struct.name }}</h4>
    <NAlert v-if="error" type="error" title="The fields could not be loaded">
      {{ error }} <NButton size="tiny" @click="reload">Retry</NButton>
    </NAlert>
    <NSpin v-else-if="!data" class="loading" />
    <VueMonacoDiffEditor
      v-else-if="commits.base"
      :original="before.code"
      :modified="after.code"
      :options="{ ...options, renderSideBySide: true }"
      :height="height"
      language="c"
      theme="vs-dark"
      @mount="onDiffMount"
    />
    <VueMonacoEditor
      v-else
      :value="after.code"
      :options="options"
      :height="height"
      language="c"
      theme="vs-dark"
      @mount="(editor: monaco.editor.IStandaloneCodeEditor) => addTimelineButtons(editor, after)"
    />
  </section>
</template>

<style scoped>
.struct-panel {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

h4 {
  margin: 0;
  padding: 12px 16px;
  font-size: 14px;
  font-family: monospace;
  color: #374151;
}

.loading {
  display: flex;
  padding: 40px;
}

:deep(.field-timeline) {
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none' stroke='%2394a3b8' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 10a7 7 0 1 0 2-4.9'/%3E%3Cpath d='M3 3v4h4'/%3E%3Cpath d='M10 6v4l2.5 1.5'/%3E%3C/svg%3E")
    center / 14px no-repeat;
  cursor: pointer;
}
</style>
