import { describe, expect, it } from 'vitest'
import { MANIFESTS } from '@/tests/toyApi'
import { Catalog } from '../catalog'
import { trailOf } from '../trail'
import { formatChange, formatProp, summarize } from '../format'

const catalog = new Catalog(MANIFESTS)

describe('catalog', () => {
  it('lists the ways in, the content of the commit first', () => {
    expect(catalog.entries.map(({ rel, title, display }) => [rel, title, display])).toEqual([
      [null, 'Filesystem', 'tree'],
      ['BOXES', 'Registry', 'tree'],
      ['MARKS', 'Symbols', 'table'],
      ['LAYOUTS', 'Structs', 'struct'],
      ['TYPE', '', null],
      ['SEALS', 'Seals', 'table'],
      ['PLATES', 'Plates', 'tree'],
      ['RECALLS', 'Recalls', 'table'],
      ['CARS', 'Cars', 'tree']
    ])
  })

  it('goes down name by name, and tells what is attached to directories', () => {
    const [boxes, marks, , type, seals] = catalog.attached
    expect(catalog.kindsAt(boxes, 0)).toEqual(['Box'])
    expect(catalog.kindsAt(boxes, 2)).toEqual(['Box', 'Toy'])
    expect(catalog.kindsAt(marks, 1)).toEqual([])
    expect([boxes, type, seals].map((entry) => catalog.isOnContainers(entry))).toEqual([
      false,
      false,
      true
    ])
    // A file has no list of its own, a directory has
    expect(trailOf(catalog, '/f::BOXES').map(({ at }) => at)).toEqual(['/', null, '/f::BOXES'])
    expect(trailOf(catalog, '/::SEALS').map(({ at }) => at)).toEqual(['/', '/::SEALS'])
  })

  it('knows what is below, and what can be downloaded', () => {
    expect(catalog.kindsBelow(catalog.entry('BOXES')!)).toEqual(['Box', 'Toy'])
    expect(['Dir', 'File', 'Box', 'Toy'].filter((kind) => catalog.isContainer(kind))).toEqual([
      'Dir',
      'Box'
    ])
    expect(['Dir', 'File', 'Box', 'Toy'].filter((kind) => catalog.isFile(kind))).toEqual(['File'])
  })
})

it('names the kinds that a list would mix up', () => {
  const [cars] = MANIFESTS.filter(({ name }) => name === 'cars')
  const [toLeaf] = cars.edges.slice(-1)
  const trunk = { ...toLeaf, rel: 'BEHIND', to: 'CarTrunk' }
  const withContainer = new Catalog([
    MANIFESTS[0],
    { ...cars, edges: [...cars.edges, trunk, { ...toLeaf, from: 'CarTrunk', to: 'CarFrontDoor' }] }
  ])
  // It looks like no other kind, but its group is after another one
  expect(withContainer.groupOf('CarTrunk')).toEqual({ title: 'Trunk', rank: 2 })

  const kinds = ['CarSeat', 'CarFrontDoor', 'Car', 'Dir', 'File', 'Box', 'Toy']
  expect(kinds.map((kind) => catalog.groupOf(kind))).toEqual([
    { title: 'Seat', rank: 0 },
    { title: 'Front door', rank: 1 },
    ...Array(5).fill(null)
  ])
})

describe('properties', () => {
  const [price] = catalog.propsOf(['Toy'])
  const [address] = catalog.propsOf(['Mark'])
  const toy = (hash: string, unit_price: number) => ({ kind: 'Toy', hash, props: { unit_price } })

  it('are formatted as the manifest says', () => {
    expect(formatProp(price, 2944)).toBe('0xB80')
    expect(formatProp(address, '9364640')).toBe('0x00000000008EE4A0')
    expect(formatProp(address, '18446744073709551615')).toBe('0xFFFFFFFFFFFFFFFF')
    expect(formatProp(address, 'n/a')).toBe('n/a')
    expect(formatProp(address, '')).toBe('(empty)')
    expect(formatProp(price, 0)).toBe('0x0')
    expect(formatProp(price, undefined)).toBe('')
    expect(formatProp(price, 1, () => 'custom')).toBe('custom')
  })

  it('say a flag in words, and nothing when there is no value', () => {
    const [sold] = catalog.propsOf(['Car'])
    // A census has its values as text
    expect([1, 0, '1', '0', undefined].map((value) => formatProp(sold, value))).toEqual([
      'yes',
      'no',
      'yes',
      'no',
      ''
    ])
    const car = (is_sold: number) => ({ kind: 'Car', hash: `${is_sold}`, props: { is_sold } })
    expect(summarize(catalog, car(0), car(1))).toBe('Is sold: no → yes')
  })

  it('show a change once', () => {
    expect(formatChange(price, toy('a', 16), toy('b', 32))).toBe('0x10 → 0x20')
    expect(formatChange(price, toy('a', 16), toy('b', 16))).toBe('0x10')
    expect(formatChange(price, null, toy('b', 16))).toBe('0x10')
  })

  it('are summed up by what differs, else by the content', () => {
    expect(summarize(catalog, toy('a', 16), toy('b', 32))).toBe('Unit price: 0x10 → 0x20')
    expect(summarize(catalog, null, toy('b', 32))).toBe('Unit price: 0x20')
    expect(summarize(catalog, toy('aaaaaaaaaa', 1), toy('bbbbbbbbbb', 1))).toBe(
      'aaaaaaaa → bbbbbbbb'
    )
  })
})
