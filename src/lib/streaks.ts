import { differenceInCalendarDays, startOfDay, subDays } from 'date-fns'
import { type DayKey, fromDayKey, toDayKey } from './dates'

/*
 * Streak math works on local calendar days, never on raw 24-hour differences.
 *
 * - `subDays` / `differenceInCalendarDays` (date-fns) step by calendar day, so a check-in at
 *   23:59 and one at 00:01 are two different days, and the 23- or 25-hour day of a DST change
 *   still counts as exactly one day.
 * - `Date.now() - last > 86_400_000` style code would break the streak at midnight or on the
 *   night the clocks move. That is the bug this file exists to avoid.
 */

/**
 * Days in a row up to today. If today is not ticked yet the streak is still alive,
 * so we count back from yesterday instead of returning 0.
 */
export function currentStreak(days: Iterable<DayKey>, today: Date): number {
  const done = new Set(days)
  let day = startOfDay(today)
  if (!done.has(toDayKey(day))) day = subDays(day, 1)
  let streak = 0
  while (done.has(toDayKey(day))) {
    streak += 1
    day = subDays(day, 1)
  }
  return streak
}

export interface StreakRun {
  length: number
  start: DayKey | null
  end: DayKey | null
}

/** Longest run of consecutive calendar days, with where it started and ended. */
export function bestStreak(days: Iterable<DayKey>): StreakRun {
  const sorted = [...new Set(days)].sort()
  let best: StreakRun = { length: 0, start: null, end: null }
  let runStart = sorted[0] ?? null
  let runLength = 0
  let prev: DayKey | null = null

  for (const day of sorted) {
    const consecutive =
      prev !== null && differenceInCalendarDays(fromDayKey(day), fromDayKey(prev)) === 1
    if (consecutive) {
      runLength += 1
    } else {
      runStart = day
      runLength = 1
    }
    if (runLength > best.length) best = { length: runLength, start: runStart, end: day }
    prev = day
  }
  return best
}
