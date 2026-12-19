import { subDays } from 'date-fns'
import { toDayKey } from './dates'
import type { HabitData } from './types'

/** Demo data so the heatmap has something to show. Deterministic for screenshots. */
const SAMPLE = [
  { id: 'read', emoji: '📖', name: 'Read 20 pages', streak: 12, today: true, density: 0.72 },
  { id: 'run', emoji: '🏃', name: 'Morning run', streak: 4, today: false, density: 0.45 },
  { id: 'water', emoji: '💧', name: 'Drink 2 L water', streak: 27, today: true, density: 0.8 },
  { id: 'ship', emoji: '💻', name: 'Ship one commit', streak: 48, today: true, density: 0.7 },
  { id: 'calm', emoji: '🧘', name: 'Meditate 10 min', streak: 0, today: false, density: 0.4 },
] as const

const HISTORY_DAYS = 400

export function sampleData(today: Date): HabitData {
  let seed = 20261205
  const rnd = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }

  const data: HabitData = { habits: [], checkIns: {} }
  for (const h of SAMPLE) {
    data.habits.push({
      id: h.id,
      name: h.name,
      emoji: h.emoji,
      createdAt: toDayKey(subDays(today, HISTORY_DAYS)),
    })
    // Offset 0 = today. The live streak covers [first, first + streak).
    const first = h.today ? 0 : 1
    const days: string[] = []
    for (let offset = HISTORY_DAYS; offset >= 0; offset--) {
      const date = subDays(today, offset)
      let done: boolean
      if (offset >= first && offset < first + h.streak) done = true
      else if (offset === first + h.streak || offset < first) done = false
      else {
        let p = h.density
        if (date.getMonth() === 7) p -= 0.3 // August holiday dip
        if (date.getDay() === 0 || date.getDay() === 6) p -= 0.1
        done = rnd() < p
      }
      if (done) days.push(toDayKey(date))
    }
    data.checkIns[h.id] = days
  }
  return data
}
