import { isDayKey } from './dates'
import type { CheckIns, Habit, HabitData } from './types'

export const BACKUP_VERSION = 1

export interface Backup extends HabitData {
  app: 'streakly'
  version: number
  exportedAt: string
}

export function toBackup(data: HabitData, now = new Date()): Backup {
  return {
    app: 'streakly',
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    habits: data.habits,
    checkIns: data.checkIns,
  }
}

export type ParseResult = { ok: true; data: HabitData } | { ok: false; error: string }

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

function isHabit(v: unknown): v is Habit {
  return (
    isRecord(v) &&
    typeof v.id === 'string' &&
    v.id.length > 0 &&
    typeof v.name === 'string' &&
    v.name.trim().length > 0 &&
    typeof v.emoji === 'string' &&
    isDayKey(v.createdAt)
  )
}

/** Validate an imported file. Never trust its shape: it may be hand-edited or from another app. */
export function parseBackup(text: string): ParseResult {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, error: 'That file isn’t valid JSON.' }
  }
  if (!isRecord(raw) || raw.app !== 'streakly') {
    return { ok: false, error: 'That isn’t a Streakly backup.' }
  }
  if (typeof raw.version !== 'number' || raw.version > BACKUP_VERSION) {
    return { ok: false, error: 'This backup comes from a newer version of Streakly.' }
  }
  if (!Array.isArray(raw.habits) || !raw.habits.every(isHabit)) {
    return { ok: false, error: 'The habits in this backup are damaged.' }
  }
  const habits = raw.habits
  const checkIns: CheckIns = {}
  if (!isRecord(raw.checkIns))
    return { ok: false, error: 'The check-ins in this backup are damaged.' }
  for (const habit of habits) {
    const days = raw.checkIns[habit.id] ?? []
    if (!Array.isArray(days) || !days.every(isDayKey)) {
      return { ok: false, error: 'The check-ins in this backup are damaged.' }
    }
    checkIns[habit.id] = [...new Set(days)].sort()
  }
  return { ok: true, data: { habits, checkIns } }
}
