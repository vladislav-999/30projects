/** Rates against one base currency: 1 BASE = rates[CODE]. */
export interface RatesSnapshot {
  base: string
  date: string
  rates: Record<string, number>
}

export interface HistoryPoint {
  date: string
  rate: number
}

export const API = 'https://api.frankfurter.dev/v2'

/** Cross-rate conversion through the snapshot's base currency. */
export function convert(
  amount: number,
  from: string,
  to: string,
  snap: RatesSnapshot,
): number | null {
  const rFrom = from === snap.base ? 1 : snap.rates[from]
  const rTo = to === snap.base ? 1 : snap.rates[to]
  if (!rFrom || !rTo || !Number.isFinite(amount)) return null
  return (amount / rFrom) * rTo
}

export function rateOf(from: string, to: string, snap: RatesSnapshot): number | null {
  return convert(1, from, to, snap)
}

type ApiRow = { date: string; base: string; quote: string; rate: number }

const isRow = (v: unknown): v is ApiRow =>
  typeof v === 'object' &&
  v !== null &&
  typeof (v as ApiRow).quote === 'string' &&
  typeof (v as ApiRow).rate === 'number' &&
  typeof (v as ApiRow).date === 'string'

/** Frankfurter v2 returns `[{ date, base, quote, rate }, ...]`. */
export function parseLatest(json: unknown, base: string): RatesSnapshot {
  if (!Array.isArray(json) || json.length === 0) throw new Error('Unexpected rates response')
  const rows = json.filter(isRow)
  const rates: Record<string, number> = {}
  let date = ''
  for (const r of rows) {
    rates[r.quote] = r.rate
    if (r.date > date) date = r.date
  }
  return { base, date, rates }
}

export function parseHistory(json: unknown): HistoryPoint[] {
  if (!Array.isArray(json)) throw new Error('Unexpected history response')
  return json
    .filter(isRow)
    .map((r) => ({ date: r.date, rate: r.rate }))
    .sort((a, b) => a.date.localeCompare(b.date))
}

/** "just now", "4 min ago", "2 h ago", "3 days ago". */
export function formatAgo(ms: number): string {
  const min = Math.floor(Math.max(0, ms) / 60_000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min} min ago`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h} h ago`
  const d = Math.floor(h / 24)
  return `${d} day${d === 1 ? '' : 's'} ago`
}

/** Accepts "1,250.50", "1250,5", " 99 " → number; returns null for junk. */
export function parseAmount(input: string): number | null {
  let s = input.replace(/[\s ']/g, '')
  if (!s) return null
  const lastComma = s.lastIndexOf(',')
  const lastDot = s.lastIndexOf('.')
  if (lastComma > lastDot) {
    // Comma is the decimal separator if it is followed by 1–2 digits ("12,5"); otherwise a thousands separator.
    s = /,\d{1,2}$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '')
  } else {
    s = s.replace(/,/g, '')
  }
  if (!/^\d*\.?\d*$/.test(s) || s === '.') return null
  return Number(s)
}

export function formatAmount(n: number, maxFractionDigits = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: n !== 0 && Math.abs(n) < 1 ? Math.min(4, maxFractionDigits + 2) : 2,
    maximumFractionDigits: Math.abs(n) < 1 ? 4 : maxFractionDigits,
  }).format(n)
}

export function formatRate(n: number): string {
  return n.toFixed(n >= 100 ? 2 : 4)
}
