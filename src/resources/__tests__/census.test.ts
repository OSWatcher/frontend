import { expect, it } from 'vitest'
import { formatShare, layersOf, seriesOf, type CensusColumn } from '../census'

const column = (without: number, ...counts: [string, number][]): CensusColumn => ({
  commit: { hash: 'h', name: 'n', date: '2020' },
  without,
  total: without + counts.reduce((sum, [, count]) => sum + count, 0),
  values: counts.map(([value, count]) => ({ value, count }))
})

it('puts the most frequent value of all the commits first, and none last', () => {
  const { drawn, others } = seriesOf([column(1, ['a', 5], ['b', 4]), column(0, ['b', 9])])
  expect(drawn.map(({ key, counts }) => [key, counts])).toEqual([
    ['=b', [4, 9]],
    ['=a', [5, 0]],
    ['without', [1, 0]]
  ])
  expect(others).toEqual([])
})

it('puts the rare values together when there are too many', () => {
  const values = [...'abcdefghijkl'].map((value, i): [string, number] => [value, 100 - i])
  const { drawn, others } = seriesOf([column(0, ...values)])
  expect(drawn).toHaveLength(9)
  expect(drawn[8]).toMatchObject({ isOthers: true, counts: [92 + 91 + 90 + 89] })
  expect(others.map(({ value }) => value)).toEqual(['i', 'j', 'k', 'l'])
})

it('stacks counts, or parts of the items of each commit', () => {
  const columns = [column(1, ['a', 3]), column(0)]
  const { drawn } = seriesOf(columns)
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
