import { describe, expect, it, vi } from 'vitest'
import { staleWhileRevalidate } from '../swr'

function memoryStorage(initial: Record<string, string> = {}) {
  const data = { ...initial }
  return {
    data,
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => {
      data[k] = v
    },
  }
}

describe('staleWhileRevalidate', () => {
  it('shows the cached value first, then the fresh one, and saves it with a timestamp', async () => {
    const storage = memoryStorage({ rates: JSON.stringify({ value: 'old', savedAt: 1000 }) })
    const seen: string[] = []
    const res = await staleWhileRevalidate({
      key: 'rates',
      storage,
      now: () => 5000,
      fetcher: async () => 'new',
      onValue: (v, source, savedAt) => seen.push(`${source}:${v}@${savedAt}`),
    })
    expect(seen).toEqual(['cache:old@1000', 'network:new@5000'])
    expect(res).toEqual({ cached: true, fresh: true })
    expect(JSON.parse(storage.data.rates!)).toEqual({ value: 'new', savedAt: 5000 })
  })

  it('keeps the cached value on screen when the network fails (offline)', async () => {
    const storage = memoryStorage({ rates: JSON.stringify({ value: 'old', savedAt: 1000 }) })
    const onValue = vi.fn<(value: string, source: 'cache' | 'network', savedAt: number) => void>()
    const res = await staleWhileRevalidate({
      key: 'rates',
      storage,
      fetcher: () => Promise.reject(new TypeError('Failed to fetch')),
      onValue,
    })
    expect(onValue).toHaveBeenCalledTimes(1)
    expect(onValue).toHaveBeenCalledWith('old', 'cache', 1000)
    expect(res.fresh).toBe(false)
    expect(res.cached).toBe(true)
  })
})

describe('staleWhileRevalidate with a build-time fallback', () => {
  it('uses the build-time fallback on a first visit, but prefers a newer cached value', async () => {
    const seen: string[] = []
    const onValue = (v: string, source: string) => seen.push(`${source}:${v}`)
    const fetcher = () => Promise.reject(new Error('offline'))
    const fallback = { value: 'seed', savedAt: 2000 }

    // No cache and no fallback: nothing to show, so the UI renders its error state.
    const none = await staleWhileRevalidate({
      key: 'k',
      storage: memoryStorage(),
      fetcher,
      onValue,
    })
    expect(none).toMatchObject({ cached: false, fresh: false })

    await staleWhileRevalidate({ key: 'k', storage: memoryStorage(), fallback, fetcher, onValue })
    const newer = memoryStorage({ k: JSON.stringify({ value: 'saved', savedAt: 3000 }) })
    await staleWhileRevalidate({ key: 'k', storage: newer, fallback, fetcher, onValue })

    expect(seen).toEqual(['cache:seed', 'cache:saved'])
  })
})
