import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope, reactive } from 'vue'
import { usePages } from '../usePages'

vi.mock('@/graphql-client', () => ({ default: {} }))

const scope = effectScope()
afterEach(() => scope.stop())

describe('usePages', () => {
  it('reads until there is enough, and drops the pages of an old question', async () => {
    const asked = reactive({ name: 'slow', wanted: 4 })
    let answerSlow = () => {}
    const load = async (name: string, first: number, after: string | null) => {
      if (name === 'slow') await new Promise<void>((resolve) => (answerSlow = resolve))
      const start = Number(after ?? 0)
      const items = Array.from({ length: Math.min(first, 2) }, (_, i) => `${name}${start + i}`)
      return { items, next: start + items.length < 10 ? String(start + items.length) : null }
    }
    const { pages, count, next, loading } = scope.run(() =>
      usePages(
        () => asked.name,
        load,
        ({ items }) => items.length,
        () => asked.wanted
      )
    )!
    asked.name = 'fast'
    await flushPromises()
    answerSlow()
    await flushPromises()
    expect(pages.value.flatMap(({ items }) => items)).toEqual(['fast0', 'fast1', 'fast2', 'fast3'])

    asked.wanted = Infinity
    await flushPromises()
    expect([count.value, next.value, loading.value]).toEqual([10, null, false])
  })
})
