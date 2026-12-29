import { describe, expect, it } from 'vitest'
import { ChangeStatus, ResolutionState } from '@/graphql-types'
import { MANIFESTS } from '@/tests/toyApi'
import { branchOfCommits } from '../branches'
import { Catalog } from '../catalog'
import { lifeOf, runsOf, sortLines, toLine, versionColor, versionLabel } from '../matrix'
import { trailOf } from '../trail'

const catalog = new Catalog(MANIFESTS)

/** One cell per letter: `.` is absent, `?` not extracted, the others are hashes */
function line(name: string, cells: string, props: Record<string, object> = {}) {
  return toLine({
    name,
    selector: `/${name}`,
    distinctHashes: new Set(cells.replace(/[.?]/g, '')).size,
    presentIn: 0,
    cells: [...cells].map((hash) =>
      hash === '.' || hash === '?'
        ? { state: hash === '.' ? ResolutionState.Absent : ResolutionState.NotExtracted }
        : { state: ResolutionState.Found, kind: 'Toy', hash, props: { ...props[hash] } }
    )
  })
}

describe('a row of the matrix', () => {
  it('numbers its versions, and knows one that comes back', () => {
    const { cells, versions } = line('car', '.aab?a')
    expect(cells).toEqual([-1, 0, 0, 1, -2, 0])
    expect(versions.map(({ hash }) => hash)).toEqual(['a', 'b'])
  })

  it('is another version when something else is next to it', () => {
    const found = (hash: string, others: string[], selector: string | null = null) => ({
      state: ResolutionState.Found,
      kind: 'Toy',
      hash,
      props: {},
      selector,
      others: others.map((hash) => ({ kind: 'Toy', hash, props: {} }))
    })
    const cells = [found('a', [], '/old'), found('b', ['a']), found('b', []), found('b', ['a'])]
    const { distinctHashes, ...row } = line('car', '')
    expect(
      toLine({ ...row, distinctHashes, presentIn: 4, cells } as Parameters<typeof toLine>[0])
    ).toMatchObject({ cells: [0, 1, 2, 1], places: ['/old', null, null, null] })
  })

  it('is drawn with one bar for the neighbours that are the same', () => {
    expect(runsOf(line('car', 'aab.?').cells)).toEqual([
      { start: 0, length: 2, cell: 0 },
      { start: 2, length: 1, cell: 1 },
      { start: 3, length: 1, cell: -1 },
      { start: 4, length: 1, cell: -2 }
    ])
    expect(versionColor(0)).not.toBe(versionColor(1))
  })

  it('is labelled with what differs, else with the rank of the version', () => {
    const prices = { a: { unit_price: 16 }, b: { unit_price: 32 } }
    expect(versionLabel(catalog, line('car', 'ab', prices), 1)).toBe('0x20')
    expect(versionLabel(catalog, line('car', 'aa', prices), 0)).toBe('0x10')
    const same = { a: { unit_price: 16 }, b: { unit_price: 16 } }
    expect(versionLabel(catalog, line('car', 'ab', same), 1)).toBe('2')
    // Cut, it would look like another one
    const large = { a: { unit_price: 0x123456 }, b: { unit_price: 0x123457 } }
    expect(versionLabel(catalog, line('car', 'ab', large), 1, undefined, 5)).toBe('2')
    expect(versionLabel(catalog, line('car', 'ab', large), 1, undefined, 8)).toBe('0x123457')
  })

  it('is labelled by its rank when many properties would be needed', () => {
    const names = ['a', 'b', 'c', 'd']
    const kinds = [{ name: 'Wide', props: names.map((name) => ({ name, type: 'int' })) }]
    const wide = new Catalog([...MANIFESTS, { name: 'wide', kinds, edges: [] }])
    const version = (hash: string, value: number) => ({
      kind: 'Wide',
      hash,
      props: Object.fromEntries(names.map((name) => [name, value]))
    })
    const versions = [version('x', 1), version('y', 2)]
    expect(versionLabel(wide, { ...line('elf', 'ab'), versions }, 1)).toBe('2')
    expect(versionLabel(wide, { ...line('elf', 'a'), versions: [versions[0]] }, 0)).toBe('')
  })

  it('is sorted by churn or by first appearance, then in the order of the API', () => {
    const lines = [line('a', '..aa'), line('b', 'abc.'), line('c', '.aba'), line('d', 'aaaa')]
    const names = (sort: Parameters<typeof sortLines>[1]) =>
      sortLines(lines, sort)
        .map(({ name }) => name)
        .join('')
    expect(names('name')).toBe('abcd')
    expect(names('churn')).toBe('bcad')
    expect(names('first')).toBe('bdca')
  })
})

describe('the life of an item', () => {
  it('compares each commit with the last one that is known', () => {
    const { Added, Modified, Removed, Unchanged } = ChangeStatus
    const life = lifeOf(line('car', '.aa?b?b.').cells)
    expect(life.map(({ status }) => status)).toEqual([
      null,
      Added,
      Unchanged,
      null,
      Modified,
      null,
      Unchanged,
      Removed
    ])
    expect(life[4].previous).toBe(2)
    expect(life[1].previous).toBe(0)
  })

  it('has nothing to compare with when it starts', () => {
    expect(lifeOf([-2, 0])[1]).toMatchObject({ status: ChangeStatus.Added, previous: null })
  })
})

it('gives a shared commit to the main branch, not to the updates that start from it', () => {
  const commits = [
    { hash: 'v1', previous: null },
    { hash: 'v2', previous: { hash: 'v1' } },
    { hash: 'v1-kb1', previous: { hash: 'v1' } },
    { hash: 'v1-kb2', previous: { hash: 'v1-kb1' } },
    { hash: 'v2-kb1', previous: { hash: 'v2' } }
  ]
  const branches = [
    { name: 'v2 updates', tracks: { hash: 'v2-kb1' } },
    { name: 'v1 updates', tracks: { hash: 'v1-kb2' } },
    { name: 'main', tracks: { hash: 'v2' } },
    { name: 'empty', tracks: null }
  ]
  expect(Object.fromEntries(branchOfCommits({ branches, commits }))).toEqual({
    v1: 'main',
    v2: 'main',
    'v1-kb1': 'v1 updates',
    'v1-kb2': 'v1 updates',
    'v2-kb1': 'v2 updates'
  })
})

it('leads to a container through its file, which is not one', () => {
  expect(trailOf(catalog, '/cfg/a%2Fb::BOXES/top')).toEqual([
    { label: 'Filesystem', at: '/' },
    { label: 'cfg', at: '/cfg' },
    { label: 'a/b', at: null },
    { label: 'Registry', at: '/cfg/a%2Fb::BOXES' },
    { label: 'top', at: '/cfg/a%2Fb::BOXES/top' }
  ])
})
