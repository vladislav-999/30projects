import { addDays, format, isValid, parseISO, startOfDay } from 'date-fns'

/** A local calendar day, `yyyy-MM-dd`. Never a timestamp: "today" means today on the user's clock. */
export type DayKey = string

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/

export function toDayKey(date: Date): DayKey {
  return format(startOfDay(date), 'yyyy-MM-dd')
}

/** Local midnight of a day key (parseISO treats a date-only string as local time). */
export function fromDayKey(key: DayKey): Date {
  return parseISO(key)
}

export function isDayKey(value: unknown): value is DayKey {
  return typeof value === 'string' && DAY_KEY.test(value) && isValid(parseISO(value))
}

/** Milliseconds until the next local midnight (DST-safe: built from calendar days, not +24 h). */
export function msUntilMidnight(now: Date): number {
  return startOfDay(addDays(now, 1)).getTime() - now.getTime()
}
