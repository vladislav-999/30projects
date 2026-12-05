import { describe, expect, it } from 'vitest'
import { toDayKey } from './dates'
import { bestStreak, currentStreak } from './streaks'

// vitest.config.ts runs the suite in Europe/Kyiv: clocks go forward on 29 Mar 2026
// (that day has 23 hours) and back on 25 Oct 2026 (25 hours).

describe('currentStreak', () => {
  it('counts a 23:59 and a 00:01 check-in as two days in a row', () => {
    const lateNight = new Date(2026, 11, 4, 23, 59)
    const justAfterMidnight = new Date(2026, 11, 5, 0, 1) // only 2 minutes later
    const days = [toDayKey(lateNight), toDayKey(justAfterMidnight)]
    expect(days).toEqual(['2026-12-04', '2026-12-05'])
    expect(currentStreak(days, justAfterMidnight)).toBe(2)
  })

  it('keeps the streak alive until today ends, then breaks it', () => {
    const days = ['2026-12-02', '2026-12-03', '2026-12-04']
    // Today (5 Dec) is not ticked yet: still 3.
    expect(currentStreak(days, new Date(2026, 11, 5, 21, 0))).toBe(3)
    // A whole day was missed: 0.
    expect(currentStreak(days, new Date(2026, 11, 6, 8, 0))).toBe(0)
  })

  it('does not break across the spring-forward and fall-back nights', () => {
    const spring = ['2026-03-28', '2026-03-29', '2026-03-30']
    expect(currentStreak(spring, new Date(2026, 2, 30, 0, 30))).toBe(3)
    const autumn = ['2026-10-24', '2026-10-25', '2026-10-26']
    expect(currentStreak(autumn, new Date(2026, 9, 26, 23, 30))).toBe(3)
  })
})

describe('bestStreak', () => {
  it('finds the longest run and where it was, ignoring duplicates and order', () => {
    const days = [
      '2026-03-31',
      '2026-03-28',
      '2026-03-29',
      '2026-03-29', // duplicate
      '2026-03-30', // 28 → 31 crosses the DST change: 4 days
      '2026-04-05',
      '2026-04-06',
    ]
    expect(bestStreak(days)).toEqual({ length: 4, start: '2026-03-28', end: '2026-03-31' })
    expect(bestStreak([])).toEqual({ length: 0, start: null, end: null })
  })
})
