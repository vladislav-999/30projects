import { describe, expect, it } from 'vitest'
import { convert, formatAgo, parseAmount, parseLatest, type RatesSnapshot } from '../rates'

const snap: RatesSnapshot = {
  base: 'USD',
  date: '2026-11-14',
  rates: { EUR: 0.9, UAH: 45, PLN: 3.6 },
}

describe('conversion', () => {
  it('parses the API response and converts via cross rates', () => {
    expect(convert(100, 'USD', 'UAH', snap)).toBe(4500)
    expect(convert(90, 'EUR', 'USD', snap)).toBeCloseTo(100)
    expect(convert(1, 'EUR', 'PLN', snap)).toBeCloseTo(4)
    expect(convert(1, 'USD', 'XYZ', snap)).toBeNull()

    const json = [
      { date: '2026-11-14', base: 'USD', quote: 'EUR', rate: 0.9 },
      { date: '2026-11-14', base: 'USD', quote: 'UAH', rate: 45 },
    ]
    expect(parseLatest(json, 'USD')).toEqual({
      base: 'USD',
      date: '2026-11-14',
      rates: { EUR: 0.9, UAH: 45 },
    })
    expect(() => parseLatest({ message: 'not found' }, 'USD')).toThrow('Unexpected rates response')
  })

  it('parses amounts typed with different separators', () => {
    expect(parseAmount('1,250.50')).toBe(1250.5)
    expect(parseAmount('1250,5')).toBe(1250.5)
    expect(parseAmount('1.250,75')).toBe(1250.75)
    expect(parseAmount(' 99 ')).toBe(99)
    expect(parseAmount('abc')).toBeNull()
    expect(parseAmount('')).toBeNull()
  })

  it('formats "updated X ago"', () => {
    expect(formatAgo(20_000)).toBe('just now')
    expect(formatAgo(4 * 60_000)).toBe('4 min ago')
    expect(formatAgo(3 * 3_600_000)).toBe('3 h ago')
    expect(formatAgo(26 * 3_600_000)).toBe('1 day ago')
  })
})
