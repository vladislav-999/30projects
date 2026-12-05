import { differenceInCalendarDays, format, max as latest, startOfMonth, subDays } from 'date-fns'
import { fromDayKey, toDayKey } from './dates'
import { bestStreak } from './streaks'
import type { HabitData } from './types'

export interface Stats {
  total: number
  thisMonth: number
  longest: number
  longestNote: string
  /** 0–1, or null when there is nothing planned yet */
  completion: number | null
}

const YEAR = 365

export function computeStats({ habits, checkIns }: HabitData, today: Date): Stats {
  const todayKey = toDayKey(today)
  const monthStart = toDayKey(startOfMonth(today))
  const yearStart = subDays(today, YEAR - 1)
  const yearStartKey = toDayKey(yearStart)

  let total = 0
  let thisMonth = 0
  let longest = 0
  let longestNote = ''
  let doneThisYear = 0
  let plannedThisYear = 0

  for (const habit of habits) {
    const days = (checkIns[habit.id] ?? []).filter((d) => d <= todayKey)
    total += days.length
    thisMonth += days.filter((d) => d >= monthStart).length
    doneThisYear += days.filter((d) => d >= yearStartKey).length

    // Planned days: from the later of "added" and "a year ago", up to and including today.
    const from = latest([fromDayKey(habit.createdAt), yearStart])
    plannedThisYear += Math.max(0, differenceInCalendarDays(today, from) + 1)

    const run = bestStreak(days)
    if (run.length > longest && run.start && run.end) {
      longest = run.length
      const a = format(fromDayKey(run.start), 'MMM')
      const b = format(fromDayKey(run.end), 'MMM')
      longestNote = `${habit.name} · ${a === b ? a : `${a}–${b}`}`
    }
  }

  return {
    total,
    thisMonth,
    longest,
    longestNote,
    completion: plannedThisYear > 0 ? Math.min(1, doneThisYear / plannedThisYear) : null,
  }
}
