import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/** Resources are described by the manifests. Only the struct renderer knows one. */
const NAMES = /WinReg|HAS_|Symbol|ntoskrnl|System32|ubuntu/
const ALLOWED = /^(graphql-types\.ts$|renderers\/struct\/|tests\/)|__tests__\//

describe('source code', () => {
  it('names no resource', () => {
    const files = readdirSync('src', { recursive: true, encoding: 'utf-8' }).filter(
      (file) => /\.(ts|vue|graphql)$/.test(file) && !ALLOWED.test(file)
    )
    expect(files.length).toBeGreaterThan(20)
    const lines = files.flatMap((file) =>
      readFileSync(`src/${file}`, 'utf-8')
        .split('\n')
        .flatMap((line, i) => (NAMES.test(line) ? [`${file}:${i + 1}: ${line.trim()}`] : []))
    )
    expect(lines).toEqual([])
  })
})
