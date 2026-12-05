import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { type DayKey, toDayKey } from './dates'
import type { HabitData } from './types'

/* ---- storage health: localStorage can throw (private mode, blocked cookies, quota) ---- */

type StorageHealth = 'ok' | 'blocked'

export const useStorageHealth = create<{ health: StorageHealth }>(() => ({ health: 'ok' }))
const mark = (health: StorageHealth) => {
  if (useStorageHealth.getState().health !== health) useStorageHealth.setState({ health })
}

/** localStorage that reports failures instead of crashing the app. */
export const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name)
    } catch {
      mark('blocked')
      return null
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value)
      mark('ok')
    } catch {
      mark('blocked')
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name)
    } catch {
      mark('blocked')
    }
  },
}

/* ---- habits store ---- */

export const STORAGE_KEY = 'streakly-v1'

interface Actions {
  addHabit: (name: string, emoji: string, today: Date) => void
  updateHabit: (id: string, patch: { name: string; emoji: string }) => void
  deleteHabit: (id: string) => void
  toggleCheckIn: (id: string, day: DayKey) => void
  replaceAll: (data: HabitData) => void
}

export type HabitsState = HabitData & Actions

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `h-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export const useHabits = create<HabitsState>()(
  // All data lives in localStorage; `persist` saves on every change with this one config.
  persist(
    (set) => ({
      habits: [],
      checkIns: {},
      addHabit: (name, emoji, today) =>
        set((s) => ({
          habits: [...s.habits, { id: newId(), name, emoji, createdAt: toDayKey(today) }],
        })),
      updateHabit: (id, patch) =>
        set((s) => ({ habits: s.habits.map((h) => (h.id === id ? { ...h, ...patch } : h)) })),
      deleteHabit: (id) =>
        set((s) => {
          const { [id]: _removed, ...checkIns } = s.checkIns
          return { habits: s.habits.filter((h) => h.id !== id), checkIns }
        }),
      toggleCheckIn: (id, day) =>
        set((s) => {
          const days = s.checkIns[id] ?? []
          const next = days.includes(day)
            ? days.filter((d) => d !== day)
            : [...days, day].sort()
          return { checkIns: { ...s.checkIns, [id]: next } }
        }),
      replaceAll: (data) => set({ habits: data.habits, checkIns: data.checkIns }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (s) => ({ habits: s.habits, checkIns: s.checkIns }),
    },
  ),
)

/** Write the current state again (used by "Retry" after storage was blocked). */
export function retrySave() {
  const { habits, checkIns } = useHabits.getState()
  useHabits.setState({ habits: [...habits], checkIns: { ...checkIns } })
}
