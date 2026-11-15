export type SaveStatus = 'saved' | 'dirty' | 'saving' | 'error'

export interface Autosaver<T> {
  /** Queue a value; it is saved `wait` ms after the LAST call (debounced). */
  schedule: (value: T) => void
  /** Save the pending value now (on blur, route change, tab close). */
  flush: () => Promise<void>
  cancel: () => void
}

/**
 * Debounced autosave: typing fires `schedule` on every keystroke, but IndexedDB is
 * written only once the user pauses, with a status the UI can show ("Saving…", "Saved").
 */
export function createAutosaver<T>(
  save: (value: T) => Promise<void>,
  wait: number,
  onStatus: (s: SaveStatus) => void,
): Autosaver<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  let pending: { value: T } | null = null

  async function flush() {
    clearTimeout(timer)
    if (!pending) return
    const { value } = pending
    pending = null
    onStatus('saving')
    try {
      await save(value)
      onStatus(pending ? 'dirty' : 'saved')
    } catch {
      onStatus('error')
    }
  }

  return {
    schedule(value) {
      pending = { value }
      onStatus('dirty')
      clearTimeout(timer)
      timer = setTimeout(() => void flush(), wait)
    },
    flush,
    cancel() {
      clearTimeout(timer)
      pending = null
    },
  }
}
