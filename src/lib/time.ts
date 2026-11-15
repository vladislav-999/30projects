/** "2H AGO", "YESTERDAY", "THU", "12 NOV" — the card date label from the design. */
export function relativeLabel(ts: number, now = Date.now()): string {
  const diff = now - ts
  const min = Math.floor(diff / 60_000)
  if (min < 1) return 'JUST NOW'
  if (min < 60) return `${min}M AGO`
  const d = new Date(ts)
  const today = new Date(now)
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  if (ts >= startOfToday) return `${Math.floor(min / 60)}H AGO`
  if (ts >= startOfToday - 86_400_000) return 'YESTERDAY'
  if (ts >= startOfToday - 6 * 86_400_000)
    return d.toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase()
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).toUpperCase()
}

export function clockTime(ts: number): string {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}
