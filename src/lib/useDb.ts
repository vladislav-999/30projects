import { useEffect, useState } from 'react'
import { db, seedIfFirstRun } from './db'

/** Opens IndexedDB once. `error` is set when the browser blocks it (e.g. some private modes). */
export function useDbStatus(): { ready: boolean; error: string | null } {
  const [state, setState] = useState<{ ready: boolean; error: string | null }>({
    ready: db.isOpen(),
    error: null,
  })
  useEffect(() => {
    let alive = true
    db.open()
      .then(() => seedIfFirstRun())
      .then(() => alive && setState({ ready: true, error: null }))
      .catch(
        (e: unknown) =>
          alive && setState({ ready: false, error: e instanceof Error ? e.message : String(e) }),
      )
    return () => {
      alive = false
    }
  }, [])
  return state
}

/** Approximate storage used by this site (IndexedDB + caches). */
export function useStorageUsage(): number | null {
  const [usage, setUsage] = useState<number | null>(null)
  useEffect(() => {
    navigator.storage
      ?.estimate?.()
      .then((e) => setUsage(e.usage ?? null))
      .catch(() => setUsage(null))
  }, [])
  return usage
}
