import { describe, it, expect } from 'vitest'
import { formatDataType, formatStructProp, parseDataType } from '../dataType'

describe('struct data types', () => {
  describe('parseDataType', () => {
    it('parses base type', () => {
      const json = { kind: 'base', name: 'unsigned long' }
      const result = parseDataType(json)

      expect(result.type).toBe('base')
      expect(result.name).toBe('unsigned long')
      expect(result.hasDataType).toBeUndefined()
    })

    it('parses base type with capitalized kind', () => {
      const json = { kind: 'Base', name: 'int' }
      const result = parseDataType(json)

      expect(result.type).toBe('base')
      expect(result.name).toBe('int')
    })

    it('parses pointer type', () => {
      const json = {
        kind: 'pointer',
        subtype: { kind: 'base', name: 'void' }
      }
      const result = parseDataType(json)

      expect(result.type).toBe('pointer')
      expect(result.hasDataType).toBeDefined()
      expect(result.hasDataType?.type).toBe('base')
      expect(result.hasDataType?.name).toBe('void')
    })

    it('parses array type', () => {
      const json = {
        kind: 'array',
        count: 15,
        subtype: { kind: 'base', name: 'char' }
      }
      const result = parseDataType(json)

      expect(result.type).toBe('array')
      expect(result.arrayCounter).toBe(15)
      expect(result.hasDataType?.name).toBe('char')
    })

    it('parses nested pointer (pointer to pointer)', () => {
      const json = {
        kind: 'pointer',
        subtype: {
          kind: 'pointer',
          subtype: { kind: 'base', name: 'void' }
        }
      }
      const result = parseDataType(json)

      expect(result.type).toBe('pointer')
      expect(result.hasDataType?.type).toBe('pointer')
      expect(result.hasDataType?.hasDataType?.type).toBe('base')
    })

    it('parses struct type', () => {
      const json = { kind: 'struct', name: '_EPROCESS' }
      const result = parseDataType(json)

      expect(result.type).toBe('struct')
      expect(result.name).toBe('_EPROCESS')
    })

    it('parses union type', () => {
      const json = { kind: 'union', name: '_LARGE_INTEGER' }
      const result = parseDataType(json)

      expect(result.type).toBe('union')
      expect(result.name).toBe('_LARGE_INTEGER')
    })

    it('parses enum type', () => {
      const json = { kind: 'enum', name: '_INTERFACE_TYPE' }
      const result = parseDataType(json)

      expect(result.type).toBe('enum')
      expect(result.name).toBe('_INTERFACE_TYPE')
    })

    it('parses bitfield type', () => {
      const json = {
        kind: 'bitfield',
        type: { kind: 'base', name: 'unsigned long' },
        bit_length: 3,
        bit_position: 5
      }
      const result = parseDataType(json)

      expect(result.type).toBe('bitfield')
      expect(result.bitLength).toBe(3)
      expect(result.bitPosition).toBe(5)
      expect(result.hasDataType?.type).toBe('base')
      expect(result.hasDataType?.name).toBe('unsigned long')
    })

    it('handles missing fields gracefully', () => {
      const json = { kind: 'struct' }
      const result = parseDataType(json)

      expect(result.type).toBe('struct')
      expect(result.name).toBeUndefined()
    })

    it('handles null input', () => {
      const result = parseDataType(null)

      expect(result.type).toBe('unknown')
      expect(result.name).toBe('unknown')
    })

    it('handles invalid input', () => {
      const result = parseDataType('invalid')

      expect(result.type).toBe('unknown')
      expect(result.name).toBe('unknown')
    })
  })

  describe('formatDataType', () => {
    it('formats base type', () => {
      const dataType = { type: 'base', name: 'unsigned long' }
      expect(formatDataType(dataType)).toBe('unsigned long')
    })

    it('formats pointer: void*', () => {
      const dataType = {
        type: 'pointer',
        hasDataType: { type: 'base', name: 'void' }
      }
      expect(formatDataType(dataType)).toBe('void*')
    })

    it('formats pointer to struct: struct _FOO*', () => {
      const dataType = {
        type: 'pointer',
        hasDataType: { type: 'struct', name: '_KPROCESS' }
      }
      expect(formatDataType(dataType)).toBe('struct _KPROCESS*')
    })

    it('formats array: char[15]', () => {
      const dataType = {
        type: 'array',
        arrayCounter: 15,
        hasDataType: { type: 'base', name: 'char' }
      }
      expect(formatDataType(dataType)).toBe('char[15]')
    })

    it('formats array without size: char[]', () => {
      const dataType = {
        type: 'array',
        hasDataType: { type: 'base', name: 'char' }
      }
      expect(formatDataType(dataType)).toBe('char[]')
    })

    it('formats nested pointers: void**', () => {
      const dataType = {
        type: 'pointer',
        hasDataType: {
          type: 'pointer',
          hasDataType: { type: 'base', name: 'void' }
        }
      }
      expect(formatDataType(dataType)).toBe('void**')
    })

    it('formats pointer to array', () => {
      const dataType = {
        type: 'pointer',
        hasDataType: {
          type: 'array',
          arrayCounter: 10,
          hasDataType: { type: 'base', name: 'int' }
        }
      }
      expect(formatDataType(dataType)).toBe('int[10]*')
    })

    it('formats struct type', () => {
      const dataType = { type: 'struct', name: '_EPROCESS' }
      expect(formatDataType(dataType)).toBe('struct _EPROCESS')
    })

    it('formats union type', () => {
      const dataType = { type: 'union', name: '_LARGE_INTEGER' }
      expect(formatDataType(dataType)).toBe('union _LARGE_INTEGER')
    })

    it('formats enumeration type', () => {
      const dataType = { type: 'enumeration', name: '_KWAIT_REASON' }
      expect(formatDataType(dataType)).toBe('enum _KWAIT_REASON')
    })

    it('formats enum type', () => {
      const dataType = { type: 'enum', name: '_INTERFACE_TYPE' }
      expect(formatDataType(dataType)).toBe('enum _INTERFACE_TYPE')
    })

    it('formats bit field', () => {
      const dataType = {
        type: 'bitfield',
        bitLength: 3,
        hasDataType: { type: 'base', name: 'unsigned long' }
      }
      expect(formatDataType(dataType)).toBe('unsigned long : 3')
    })

    it('handles pointer without inner type', () => {
      const dataType = { type: 'pointer' }
      expect(formatDataType(dataType)).toBe('void*')
    })

    it('handles unknown type', () => {
      const dataType = { type: 'custom', name: 'CustomType' }
      expect(formatDataType(dataType)).toBe('CustomType')
    })

    it('handles null input', () => {
      expect(formatDataType(null as any)).toBe('unknown')
    })
  })

  describe('parseDataType + formatDataType integration', () => {
    it('formats base type from backend JSON', () => {
      const json = { kind: 'Base', name: 'int' }
      expect(formatDataType(parseDataType(json))).toBe('int')
    })

    it('formats pointer from backend JSON', () => {
      const json = { kind: 'pointer', subtype: { kind: 'base', name: 'void' } }
      expect(formatDataType(parseDataType(json))).toBe('void*')
    })

    it('formats struct from backend JSON', () => {
      const json = { kind: 'struct', name: '_EX_PUSH_LOCK' }
      expect(formatDataType(parseDataType(json))).toBe('struct _EX_PUSH_LOCK')
    })

    it('formats enum from backend JSON', () => {
      const json = { kind: 'enum', name: '_INTERFACE_TYPE' }
      expect(formatDataType(parseDataType(json))).toBe('enum _INTERFACE_TYPE')
    })

    it('formats union from backend JSON', () => {
      const json = { kind: 'union', name: '__anonymous_1d83' }
      expect(formatDataType(parseDataType(json))).toBe('union __anonymous_1d83')
    })

    it('formats bitfield from backend JSON', () => {
      const json = {
        kind: 'bitfield',
        type: { kind: 'base', name: 'unsigned long' },
        bit_length: 1,
        bit_position: 0
      }
      expect(formatDataType(parseDataType(json))).toBe('unsigned long : 1')
    })

    it('formats array of pointers from backend JSON', () => {
      const json = {
        count: 2,
        kind: 'array',
        subtype: { kind: 'pointer', subtype: { kind: 'base', name: 'void' } }
      }
      expect(formatDataType(parseDataType(json))).toBe('void*[2]')
    })

    it('formats nested pointer from backend JSON', () => {
      const json = {
        kind: 'pointer',
        subtype: { kind: 'pointer', subtype: { kind: 'base', name: 'void' } }
      }
      expect(formatDataType(parseDataType(json))).toBe('void**')
    })

    it('formats pointer to struct from backend JSON', () => {
      const json = {
        kind: 'pointer',
        subtype: { kind: 'struct', name: '_KPROCESS' }
      }
      expect(formatDataType(parseDataType(json))).toBe('struct _KPROCESS*')
    })
  })

  it('formats the stored type of a field, and leaves the rest to the manifest', () => {
    const stored = '{"kind": "pointer", "subtype": {"kind": "struct", "name": "_FOO"}}'
    expect(formatStructProp('data_type', stored)).toBe('struct _FOO*')
    expect(formatStructProp('data_type', 'not json')).toBeUndefined()
    expect(formatStructProp('offset', 8)).toBeUndefined()
  })
})
