import { addDays, format, startOfDay, startOfWeek, subWeeks } from 'date-fns'
import { type DayKey, toDayKey } from './dates'

export const WEEKS = 53
export const DAYS = 7

export type Level = 0 | 1 | 2 | 3 | 4

export interface HeatCell {
  key: DayKey
  date: Date
  count: number
  level: Level
  week: number
  weekday: number
  /** Days after today in the last column: drawn as nothing. */
  future: boolean
}

export interface MonthLabel {
  week: number
  label: string
}

export interface Heatmap {
  cells: HeatCell[]
  months: MonthLabel[]
  /** Check-ins inside the grid (the last 53 weeks up to today). */
  total: number
}

/** 0, 1, 2, 3, 4+ check-ins a day → level 0–4 (the legend under the grid). */
export function levelFor(count: number): Level {
  return Math.min(4, Math.max(0, Math.floor(count))) as Level
}

/**
 * 53 × 7 grid ending in the current week, weeks start on Sunday (GitHub layout).
 * Covers the last 365 days plus the padding needed to fill whole weeks.
 * Pure and cheap, but App still memoises it so hover and typing never rebuild it.
 */
export function buildHeatmap(
  today: Date,
  counts: ReadonlyMap<DayKey, number>,
  { single = false }: { single?: boolean } = {},
): Heatmap {
  const end = startOfDay(today)
  const start = startOfWeek(subWeeks(end, WEEKS - 1))
  const cells: HeatCell[] = []
  const months: MonthLabel[] = []
  let total = 0
  let lastMonth = -1
  let lastLabelWeek = -9

  for (let i = 0; i < WEEKS * DAYS; i++) {
    const date = addDays(start, i) // calendar step: no DST drift
    const key = toDayKey(date)
    const future = date > end
    const count = future ? 0 : (counts.get(key) ?? 0)
    const week = Math.floor(i / DAYS)
    const weekday = i % DAYS
    total += count
    // One habit can only be 0 or 1 a day: show a done day in the main accent, not the palest step.
    const level: Level = single ? (count > 0 ? 2 : 0) : levelFor(count)
    cells.push({ key, date, count, level, week, weekday, future })

    if (weekday === 0) {
      const month = date.getMonth()
      // Label a column when a new month starts, unless the previous label is too close.
      if (month !== lastMonth && week - lastLabelWeek > 2) {
        months.push({ week, label: format(date, 'MMM') })
        lastLabelWeek = week
      }
      lastMonth = month
    }
  }
  return { cells, months, total }
}

/** Count check-ins per day across habits. */
export function countByDay(lists: Iterable<readonly DayKey[]>): Map<DayKey, number> {
  const counts = new Map<DayKey, number>()
  for (const days of lists) {
    for (const day of days) counts.set(day, (counts.get(day) ?? 0) + 1)
  }
  return counts
}
