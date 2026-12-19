import { describe, expect, it } from 'vitest'
import { buildHeatmap, countByDay, levelFor } from './heatmap'

describe('buildHeatmap', () => {
  const today = new Date(2026, 11, 5, 15, 0) // Saturday

  it('builds 53 Sunday-first weeks that end with today, one cell per calendar day', () => {
    const { cells } = buildHeatmap(today, new Map())
    expect(cells).toHaveLength(53 * 7)
    expect(cells[0]?.date.getDay()).toBe(0) // first column starts on a Sunday
    const last = cells.at(-1)
    expect(last?.key).toBe('2026-12-05')
    expect(last?.future).toBe(false)
    // Consecutive cells are consecutive days, even across both DST changes.
    const keys = new Set(cells.map((c) => c.key))
    expect(keys.size).toBe(cells.length)
    expect(keys.has('2026-03-29')).toBe(true)
    expect(keys.has('2026-10-25')).toBe(true)
  })

  it('maps 0, 1, 2, 3, 4+ check-ins to levels and totals the grid', () => {
    const counts = countByDay([
      ['2026-12-01', '2026-12-02', '2026-12-05'],
      ['2026-12-02', '2026-12-05'],
      ['2026-12-05', '2020-01-01'], // far outside the grid: not counted
    ])
    const { cells, total } = buildHeatmap(today, counts)
    const byKey = new Map(cells.map((c) => [c.key, c]))
    expect(byKey.get('2026-12-05')?.level).toBe(3)
    expect(byKey.get('2026-12-02')?.level).toBe(2)
    expect(total).toBe(6)
    expect([0, 1, 2, 3, 4, 9].map(levelFor)).toEqual([0, 1, 2, 3, 4, 4])
  })
})
