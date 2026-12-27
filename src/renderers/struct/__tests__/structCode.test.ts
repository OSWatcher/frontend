import { describe, expect, it } from 'vitest'
import type { Row } from '@/resources/api'
import { structCode } from '../structCode'

const version = (props: Record<string, unknown>) => ({ kind: 'any', hash: 'hash', props })
const LONG = '{"kind": "base", "name": "unsigned long"}'
const POINTER = '{"kind": "pointer", "subtype": {"kind": "base", "name": "void"}}'

function field(name: string, before: [number, string] | null, after: [number, string] | null) {
  const side = (props: [number, string] | null) =>
    props && version({ offset: props[0], data_type: props[1] })
  return { name, before: side(before), after: side(after) } as Row
}

const fields = [
  field('Added', null, [0, LONG]),
  field('Moved', [0, LONG], [4, POINTER]),
  field('Removed', [4, LONG], null)
]

describe('structCode', () => {
  it('declares the fields of each side by offset', () => {
    expect(structCode('_FOO', version({ size: 8 }), fields, 'before').code).toBe(
      [
        'typedef struct _FOO {',
        '    /* 0x0000 */ unsigned long Moved;',
        '    /* 0x0004 */ unsigned long Removed;',
        '} FOO; /* size: 0x8 */'
      ].join('\n')
    )
    expect(structCode('FOO', version({ size: 2944 }), fields, 'after').code).toBe(
      [
        'typedef struct _FOO {',
        '    /* 0x0000 */ unsigned long Added;',
        '    /* 0x0004 */ void* Moved;',
        '} FOO; /* size: 0xB80 */'
      ].join('\n')
    )
  })

  it('knows the field of each line', () => {
    const { fields: lines } = structCode('_FOO', version({ size: 8 }), fields, 'after')
    expect([...lines].map(([line, { name }]) => [line, name])).toEqual([
      [2, 'Added'],
      [3, 'Moved']
    ])
  })

  it('says when the struct is not there', () => {
    expect(structCode('_FOO', null, fields, 'before')).toEqual({
      code: '/* _FOO does not exist in this commit */',
      fields: new Map()
    })
  })
})
