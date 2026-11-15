import type { Units } from './city'

const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const
const DIR_NAMES: Record<(typeof DIRS)[number], string> = {
  N: 'north',
  NE: 'northeast',
  E: 'east',
  SE: 'southeast',
  S: 'south',
  SW: 'southwest',
  W: 'west',
  NW: 'northwest',
}

export function compass(deg: number): (typeof DIRS)[number] {
  return DIRS[Math.round((((deg % 360) + 360) % 360) / 45) % 8]!
}
export const compassName = (deg: number) => DIR_NAMES[compass(deg)]

export const temp = (n: number) => `${Math.round(n)}°`.replace('-', '−')
export const speedUnit = (u: Units) => (u === 'imperial' ? 'mph' : 'km/h')
export const precipUnit = (u: Units) => (u === 'imperial' ? 'in' : 'mm')

export function uvLevel(uv: number): { label: string; advice: string } {
  if (uv < 3) return { label: 'Low', advice: 'No sun protection needed' }
  if (uv < 6) return { label: 'Moderate', advice: 'Wear sunglasses and sunscreen' }
  if (uv < 8) return { label: 'High', advice: 'Cover up and seek shade at midday' }
  if (uv < 11) return { label: 'Very high', advice: 'Avoid the sun around noon' }
  return { label: 'Extreme', advice: 'Stay indoors at midday' }
}

export function aqiLevel(aqi: number): string {
  if (aqi <= 50) return 'Good'
  if (aqi <= 100) return 'Moderate'
  if (aqi <= 150) return 'Unhealthy for sensitive groups'
  if (aqi <= 200) return 'Unhealthy'
  return 'Very unhealthy'
}

/** "2026-11-15T07:12" → "07:12" (Open-Meteo already returns local time). */
export const clock = (iso: string) => iso.slice(11, 16)

export function duration(sec: number): string {
  const h = Math.floor(sec / 3600)
  const m = Math.round((sec % 3600) / 60)
  return `${h}h ${String(m).padStart(2, '0')}m`
}

export function weekday(date: string, index: number): string {
  if (index === 0) return 'Today'
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'short',
    timeZone: 'UTC',
  })
}

export function longDate(iso: string): string {
  return new Date(`${iso.slice(0, 10)}T12:00:00Z`)
    .toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    })
    .toUpperCase()
}
