import { afterEach, describe, expect, it, vi } from 'vitest'
import { SEARCH_DEBOUNCE_MS, debounce } from './debounce'

afterEach(() => vi.useRealTimers())

describe('debounce', () => {
  it('fires once, 300 ms after the last keystroke, with the latest value', () => {
    vi.useFakeTimers()
    const search = vi.fn<(q: string) => void>()
    const debounced = debounce(search, SEARCH_DEBOUNCE_MS)

    debounced('K')
    vi.advanceTimersByTime(100)
    debounced('Ky')
    vi.advanceTimersByTime(100)
    debounced('Kyiv')
    vi.advanceTimersByTime(299)
    expect(search).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1)
    expect(search).toHaveBeenCalledTimes(1)
    expect(search).toHaveBeenCalledWith('Kyiv')
  })

  it('can be cancelled (e.g. when the input is cleared)', () => {
    vi.useFakeTimers()
    const search = vi.fn<(q: string) => void>()
    const debounced = debounce(search, SEARCH_DEBOUNCE_MS)
    debounced('Lis')
    debounced.cancel()
    vi.advanceTimersByTime(1000)
    expect(search).not.toHaveBeenCalled()
  })
})
