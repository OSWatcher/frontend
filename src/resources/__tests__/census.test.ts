import { expect, it } from 'vitest'
import {
  analyzedOnly,
  formatShare,
  layersOf,
  seriesOf,
  withValue,
  type CensusColumn
} from '../census'

const column = (without: number, ...counts: [string, number][]): CensusColumn => ({
  commit: { hash: 'h', name: 'n', date: '2020' },
  analyzed: true,
  without,
  total: without + counts.reduce((sum, [, count]) => sum + count, 0),
  values: counts.map(([value, count]) => ({ value, count }))
})

it('puts the most frequent value of all the commits first, and none last', () => {
  const drawn = seriesOf([column(1, ['a', 5], ['b', 4]), column(0, ['b', 9])])
  expect(drawn.map(({ key, counts }) => [key, counts])).toEqual([
    ['=b', [4, 9]],
    ['=a', [5, 0]],
    ['without', [1, 0]]
  ])
})

it('puts the rare values together when there are too many', () => {
  const values = [...'abcdefghijkl'].map((value, i): [string, number] => [value, 100 - i])
  const drawn = seriesOf([column(0, ...values)])
  expect(drawn).toHaveLength(9)
  expect(drawn[8]).toMatchObject({ value: null, counts: [92 + 91 + 90 + 89] })
  expect(drawn[8].members.map(({ value }) => value)).toEqual(['i', 'j', 'k', 'l'])
})

it('stacks counts, or parts of the items of each commit', () => {
  const columns = [column(1, ['a', 3]), column(0)]
  const drawn = seriesOf(columns)
  expect(layersOf(columns, drawn, false)).toEqual([
    [
      { series: '=a', from: 0, to: 3 },
      { series: 'without', from: 3, to: 4 }
    ],
    []
  ])
  expect(layersOf(columns, drawn, true)[0][1]).toMatchObject({ from: 0.75, to: 1 })
})

it('never rounds a share to nothing or to everything', () => {
  expect([formatShare(1, 5000), formatShare(4999, 5000), formatShare(0, 9)]).toEqual([
    '<0.1%',
    '>99.9%',
    '0%'
  ])
  expect([formatShare(1, 3), formatShare(9, 9), formatShare(0, 0)]).toEqual(['33.3%', '100%', ''])
})

it('gives a flag the same colours whatever is the most frequent', () => {
  const colors = (columns: CensusColumn[]) =>
    new Map(seriesOf(columns, true).map(({ value, color }) => [value, color]))
  const mostlyOff = colors([column(0, ['0', 9], ['1', 1])])
  expect([...mostlyOff.keys()]).toEqual(['1', '0'])
  expect(colors([column(0, ['1', 9], ['0', 1])])).toEqual(mostlyOff)
  expect(colors([column(0, ['0', 9])]).get('0')).toBe(mostlyOff.get('0'))
})

it('puts numbers in order, and in ranges when there are many', () => {
  const few = seriesOf([column(0, ['10', 5], ['9', 1], ['200', 9])], true)
  expect(few.map(({ value }) => value)).toEqual(['9', '10', '200'])

  const sizes = Array.from({ length: 80 }, (_, i): [string, number] => [String(80 - i), 1])
  const ranges = seriesOf([column(3, ...sizes)], true)
  expect(ranges).toHaveLength(9)
  expect(ranges[0].members.map(({ value }) => value)).toEqual(
    Array.from({ length: 10 }, (_, i) => String(1 + i))
  )
  expect(ranges.map(({ counts }) => counts[0])).toEqual([...Array(8).fill(10), 3])
  // A value that most items have is not lost in a range
  const skewed = seriesOf([column(0, ['0', 1000], ...sizes)], true)
  expect(skewed[0]).toMatchObject({ value: '0', members: [] })
})

it('keeps the size that stands out apart from close ones', () => {
  const sizes = Array.from({ length: 20 }, (_, i): [string, number] => [String(1000 + i), 1])
  const ranges = seriesOf([column(0, ...sizes, ['1600', 1])], true)
  expect(ranges.map(({ value, members }) => value ?? members.length)).toEqual([20, '1600'])
  expect(ranges[0].color).not.toBe(ranges[1].color)
})

it('leaves out the items without a value', () => {
  expect(withValue([column(6, ['1', 3], ['0', 1])])[0]).toMatchObject({ total: 4, without: 0 })
})

it('forgets the numbers of a commit that was not fully analyzed', () => {
  const partial = { ...column(1, ['a', 2]), analyzed: false }
  expect(analyzedOnly([column(0, ['a', 5]), partial])).toEqual([
    column(0, ['a', 5]),
    { ...partial, total: 0, without: 0, values: [] }
  ])
})
