export type Units = 'metric' | 'imperial'

export interface Place {
  name: string
  lat: number
  lon: number
  country?: string
  admin1?: string
  countryCode?: string
}

/** "São Paulo" → "sao-paulo". */
export function slugify(name: string): string {
  return (
    name
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'place'
  )
}

/** "new-york" → "New York" (fallback display name when geocoding has no match). */
export function unslugify(slug: string): string {
  return decodeURIComponent(slug)
    .split('-')
    .filter(Boolean)
    .map((w) => w[0]!.toUpperCase() + w.slice(1))
    .join(' ')
}

const round = (n: number) => Math.round(n * 100) / 100

/**
 * The city lives in the URL: /city/kyiv?lat=50.45&lon=30.52.
 * Every forecast has a link you can bookmark or share.
 */
export function cityHref(
  place: Pick<Place, 'name' | 'lat' | 'lon'>,
  units: Units = 'metric',
): string {
  const params = new URLSearchParams({
    lat: String(round(place.lat)),
    lon: String(round(place.lon)),
  })
  if (units === 'imperial') params.set('units', 'imperial')
  return `/city/${slugify(place.name)}?${params}`
}

type Search = Record<string, string | string[] | undefined>

/** Validates lat/lon/units from the query string. Returns null when the coordinates are unusable. */
export function parseCityParams(search: Search): { lat: number; lon: number; units: Units } | null {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)
  const latRaw = one(search.lat)
  const lonRaw = one(search.lon)
  if (!latRaw || !lonRaw) return null
  const lat = Number(latRaw)
  const lon = Number(lonRaw)
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return null
  }
  return { lat, lon, units: one(search.units) === 'imperial' ? 'imperial' : 'metric' }
}

export const POPULAR: Place[] = [
  { name: 'Kyiv', lat: 50.45, lon: 30.52, country: 'Ukraine' },
  { name: 'Lviv', lat: 49.84, lon: 24.02, country: 'Ukraine' },
  { name: 'Lisbon', lat: 38.72, lon: -9.14, country: 'Portugal' },
  { name: 'Tokyo', lat: 35.69, lon: 139.69, country: 'Japan' },
  { name: 'New York', lat: 40.71, lon: -74.01, country: 'United States' },
]
