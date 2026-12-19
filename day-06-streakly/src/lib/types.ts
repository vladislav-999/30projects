import type { DayKey } from './dates'

export interface Habit {
  id: string
  name: string
  emoji: string
  /** Local day the habit was added; completion % only counts days from here on. */
  createdAt: DayKey
}

/** habit id → the local days it was ticked */
export type CheckIns = Record<string, DayKey[]>

export interface HabitData {
  habits: Habit[]
  checkIns: CheckIns
}
