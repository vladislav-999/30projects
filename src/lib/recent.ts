import type { Place } from './city'

const KEY = 'sky-recent'
const MAX = 6
const EVENT = 'sky-recent-change'

export function readRecent(): Place[] {
  try {
    const raw = localStorage.getItem(KEY)
    const list: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(list)
      ? list.filter(
          (p): p is Place =>
            typeof p?.name === 'string' && typeof p?.lat === 'number' && typeof p?.lon === 'number',
        )
      : []
  } catch {
    return []
  }
}

/** Most recent first, no duplicates (same name and ~same coordinates). */
export function addRecent(list: Place[], place: Place): Place[] {
  const same = (a: Place) =>
    a.name === place.name &&
    Math.abs(a.lat - place.lat) < 0.05 &&
    Math.abs(a.lon - place.lon) < 0.05
  return [place, ...list.filter((p) => !same(p))].slice(0, MAX)
}

export function saveRecent(list: Place[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
    window.dispatchEvent(new Event(EVENT))
  } catch {
    // Storage blocked: recent cities just won't be remembered.
  }
}

export function subscribeRecent(cb: () => void): () => void {
  const onStorage = (e: StorageEvent) => e.key === KEY && cb()
  window.addEventListener(EVENT, cb)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener('storage', onStorage)
  }
}

/** Raw string snapshot so useSyncExternalStore can compare cheaply. */
export function recentSnapshot(): string {
  try {
    return localStorage.getItem(KEY) ?? '[]'
  } catch {
    return '[]'
  }
}
