import type { VersionFieldsFragment } from '@/graphql-types'
import type { Row } from '@/resources/api'
import { formatStructProp } from './dataType'

export interface StructCode {
  code: string
  /** The field declared on each line, by line number */
  fields: Map<number, Row>
}

const hex = (value: number) => value.toString(16).toUpperCase()

/**
 * One version of a struct as a C definition. `side` says which version of the fields to take: the
 * ones that do not exist on that side are left out.
 */
export function structCode(
  name: string,
  struct: VersionFieldsFragment | null,
  fields: Row[],
  side: 'before' | 'after'
): StructCode {
  if (!struct) {
    return { code: `/* ${name} does not exist in this commit */`, fields: new Map() }
  }
  const offset = (row: Row) => Number(row[side]!.props.offset)
  const declared = fields.filter((row) => row[side]).sort((a, b) => offset(a) - offset(b))
  const bare = name.replace(/^_/, '')
  const lines = [
    `typedef struct _${bare} {`,
    ...declared.map((row) => {
      const type = formatStructProp('data_type', row[side]!.props.data_type) ?? 'unknown'
      return `    /* 0x${hex(offset(row)).padStart(4, '0')} */ ${type} ${row.name};`
    }),
    `} ${bare}; /* size: 0x${hex(Number(struct.props.size))} */`
  ]
  return {
    code: lines.join('\n'),
    fields: new Map(declared.map((row, i) => [i + 2, row]))
  }
}
