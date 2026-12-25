import { describe, it, expect } from 'vitest'
import { formatRegistryValue, parseRegistryDiffEntries } from '@/utils/registry'

const setValue = { type: 'REG_EXPAND_SZ', value: 'C:\\old' }
const emptyValue = { type: 'REG_SZ', value: '' }

function parse(status: string, old_props: object | null, new_props: object | null) {
  const entry = { name: 'Path', type: 'WinRegValue', status, old_props, new_props }
  return parseRegistryDiffEntries([entry], '/')[0]
}

describe('registry diff values', () => {
  it('shows an emptied value as empty, not as its old content', () => {
    const entry = parse('MOD', setValue, emptyValue)
    expect(entry).toMatchObject({ value: '', valueType: 'REG_SZ', baseValue: 'C:\\old' })
    expect(formatRegistryValue(entry.value)).toBe('(empty)')
  })

  it('shows the old value of a deleted entry', () => {
    expect(parse('DEL', setValue, null)).toMatchObject({ value: 'C:\\old' })
  })

  it('keeps the dash for entries without a value', () => {
    expect(formatRegistryValue(undefined)).toBe('-')
  })
})
