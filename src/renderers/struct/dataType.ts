/** The type of a field, as extractors store it in `data_type`. */
export interface ParsedDataType {
  type: string // "base", "pointer", "array", "struct", "union", "enumeration", etc.
  name?: string
  hasDataType?: ParsedDataType // Recursive for pointers/arrays
  arrayCounter?: number
  bitPosition?: number
  bitLength?: number
}

/** The type of a field in C. Undefined for the other properties, and for what is not JSON. */
export function formatStructProp(name: string, value: unknown): string | undefined {
  if (name !== 'data_type') return undefined
  try {
    return formatDataType(parseDataType(JSON.parse(String(value))))
  } catch {
    return undefined
  }
}

/**
 * Parse data_type JSON field into structured representation
 * @param dataTypeJson - Raw JSON from data_type field (backend format)
 * @returns Parsed data type structure
 */
export function parseDataType(dataTypeJson: any): ParsedDataType {
  if (!dataTypeJson || typeof dataTypeJson !== 'object') {
    return { type: 'unknown', name: 'unknown' }
  }

  // Backend uses 'kind' field with case variations (Base, base, etc.)
  const rawKind = dataTypeJson.kind || 'unknown'
  const kind = rawKind.toLowerCase()

  const parsed: ParsedDataType = {
    type: kind,
    name: dataTypeJson.name || undefined,
    arrayCounter: dataTypeJson.count ?? undefined,
    bitPosition: dataTypeJson.bit_position ?? undefined,
    bitLength: dataTypeJson.bit_length ?? undefined
  }

  // Handle nested types:
  // - 'subtype' for pointers/arrays
  // - 'type' for bitfields (contains base type object)
  const nestedType = dataTypeJson.subtype || (kind === 'bitfield' ? dataTypeJson.type : null)

  if (nestedType && typeof nestedType === 'object') {
    parsed.hasDataType = parseDataType(nestedType)
  }

  return parsed
}

/**
 * Format parsed data type as C-style type string
 * @param dataType - Parsed data type structure
 * @returns C-style type string (e.g., "void*", "char[15]", "struct _FOO")
 */
export function formatDataType(dataType: ParsedDataType): string {
  if (!dataType || !dataType.type) {
    return 'unknown'
  }

  switch (dataType.type) {
    case 'base':
      // Base types: unsigned long, char, void, int, etc.
      return dataType.name || 'unknown'

    case 'pointer': {
      // Pointers: void*, struct _FOO*, etc.
      if (!dataType.hasDataType) {
        return 'void*'
      }
      const innerType = formatDataType(dataType.hasDataType)
      return `${innerType}*`
    }

    case 'array': {
      // Arrays: char[15], unsigned long[4], etc.
      if (!dataType.hasDataType) {
        return 'unknown[]'
      }
      const innerType = formatDataType(dataType.hasDataType)
      const count = dataType.arrayCounter !== undefined ? dataType.arrayCounter : ''
      return `${innerType}[${count}]`
    }

    case 'struct':
      // Structs: struct _EPROCESS, struct _LIST_ENTRY, etc.
      return dataType.name ? `struct ${dataType.name}` : 'struct'

    case 'union':
      // Unions: union _LARGE_INTEGER, etc.
      return dataType.name ? `union ${dataType.name}` : 'union'

    case 'enum':
    case 'enumeration':
      // Enumerations: enum _KWAIT_REASON, etc.
      return dataType.name ? `enum ${dataType.name}` : 'enum'

    case 'bitfield':
      // Bit fields: unsigned long : 3
      if (dataType.hasDataType && dataType.bitLength !== undefined) {
        const baseType = formatDataType(dataType.hasDataType)
        return `${baseType} : ${dataType.bitLength}`
      }
      return 'bitfield'

    default:
      // Unknown types - show type name
      return dataType.name || dataType.type
  }
}
