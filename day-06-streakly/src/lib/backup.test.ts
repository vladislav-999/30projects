import { describe, expect, it } from 'vitest'
import { parseBackup, toBackup } from './backup'
import { sampleData } from './sample'
import { computeStats } from './stats'

describe('backup', () => {
  it('round-trips export → import', () => {
    const data = sampleData(new Date(2026, 11, 5))
    const result = parseBackup(JSON.stringify(toBackup(data)))
    expect(result).toEqual({ ok: true, data })
  })

  it('rejects files that are not a valid Streakly backup', () => {
    expect(parseBackup('{oops').ok).toBe(false)
    expect(parseBackup('{"app":"other"}').ok).toBe(false)
    const badDay = {
      app: 'streakly',
      version: 1,
      habits: [{ id: 'a', name: 'Read', emoji: '📖', createdAt: '2026-01-01' }],
      checkIns: { a: ['2026-13-40'] },
    }
    expect(parseBackup(JSON.stringify(badDay))).toEqual({
      ok: false,
      error: 'The check-ins in this backup are damaged.',
    })
  })
})

describe('computeStats', () => {
  it('counts totals, the longest streak and completion of planned days', () => {
    const today = new Date(2026, 11, 5)
    const stats = computeStats(
      {
        habits: [{ id: 'a', name: 'Read', emoji: '📖', createdAt: '2026-12-01' }],
        checkIns: { a: ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05'] },
      },
      today,
    )
    expect(stats.total).toBe(4)
    expect(stats.longest).toBe(3)
    expect(stats.longestNote).toBe('Read · Dec')
    expect(stats.completion).toBeCloseTo(4 / 5) // 1–5 Dec planned, 4 done
  })
})
