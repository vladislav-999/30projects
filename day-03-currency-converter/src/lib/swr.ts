export interface Cached<T> {
  value: T
  savedAt: number
}

export interface SwrOptions<T> {
  key: string
  fetcher: () => Promise<T>
  /** Called with the cached value first (instantly), then again with the fresh value. */
  onValue: (value: T, source: 'cache' | 'network', savedAt: number) => void
  storage?: Pick<Storage, 'getItem' | 'setItem'>
  now?: () => number
  /** Shown when nothing is cached yet (e.g. rates baked into the build). */
  fallback?: Cached<T> | null
}

export type SwrResult = { cached: boolean; fresh: boolean; error?: unknown }

export function readCache<T>(
  key: string,
  storage: Pick<Storage, 'getItem'> = localStorage,
): Cached<T> | null {
  try {
    const raw = storage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Cached<T>
    return typeof parsed?.savedAt === 'number' && 'value' in parsed ? parsed : null
  } catch {
    return null
  }
}

/**
 * Stale-while-revalidate.
 * 1. Show the cached value immediately (no spinner, works offline).
 * 2. Fetch a fresh value in the background.
 * 3. When it arrives, save it with a timestamp and show it.
 * If the network fails, the cached value simply stays on screen.
 */
export async function staleWhileRevalidate<T>(opts: SwrOptions<T>): Promise<SwrResult> {
  const storage = opts.storage ?? localStorage
  const now = opts.now ?? Date.now
  const stored = readCache<T>(opts.key, storage)
  // Use whichever is newer: what this browser saved, or the fallback.
  const cached =
    stored && (!opts.fallback || stored.savedAt >= opts.fallback.savedAt)
      ? stored
      : (opts.fallback ?? null)
  if (cached) opts.onValue(cached.value, 'cache', cached.savedAt)

  try {
    const value = await opts.fetcher()
    const savedAt = now()
    try {
      storage.setItem(opts.key, JSON.stringify({ value, savedAt } satisfies Cached<T>))
    } catch {
      // Storage full or blocked: still show the fresh value.
    }
    opts.onValue(value, 'network', savedAt)
    return { cached: !!cached, fresh: true }
  } catch (error) {
    return { cached: !!cached, fresh: false, error }
  }
}
