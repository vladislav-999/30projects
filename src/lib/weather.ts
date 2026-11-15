import type { Units } from './city'

const FORECAST = 'https://api.open-meteo.com/v1/forecast'
const AIR = 'https://air-quality-api.open-meteo.com/v1/air-quality'
const GEO = 'https://geocoding-api.open-meteo.com/v1/search'

/** Raw Open-Meteo response (only the fields we request). */
export interface ForecastResponse {
  timezone: string
  utc_offset_seconds: number
  current: {
    time: string
    temperature_2m: number
    relative_humidity_2m: number
    apparent_temperature: number
    is_day: number
    weather_code: number
    pressure_msl: number
    wind_speed_10m: number
    wind_direction_10m: number
    wind_gusts_10m: number
  }
  hourly: {
    time: string[]
    temperature_2m: number[]
    precipitation_probability: (number | null)[]
    precipitation: number[]
    weather_code: number[]
    visibility: number[]
    dew_point_2m: number[]
    uv_index: number[]
    is_day: number[]
  }
  daily: {
    time: string[]
    weather_code: number[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    sunrise: string[]
    sunset: string[]
    uv_index_max: number[]
    precipitation_probability_max: (number | null)[]
    daylight_duration: number[]
  }
}

export interface HourPoint {
  time: string
  label: string
  temp: number
  precipProb: number
  precip: number
  code: number
  isDay: boolean
}

export interface Forecast {
  timezone: string
  localTime: string
  current: {
    temp: number
    feels: number
    humidity: number
    code: number
    isDay: boolean
    pressure: number
    wind: number
    windDir: number
    gusts: number
    dewPoint: number
    uv: number
    visibilityKm: number
    precipProb: number
  }
  next24: HourPoint[]
  days: {
    date: string
    code: number
    max: number
    min: number
    precipProb: number
  }[]
  sun: { sunrise: string; sunset: string; daylightSec: number }
  units: Units
}

export function forecastUrl(lat: number, lon: number, units: Units): string {
  const p = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
    hourly:
      'temperature_2m,precipitation_probability,precipitation,weather_code,visibility,dew_point_2m,uv_index,is_day',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,daylight_duration',
    timezone: 'auto',
    forecast_days: '7',
  })
  if (units === 'imperial') {
    p.set('temperature_unit', 'fahrenheit')
    p.set('wind_speed_unit', 'mph')
    p.set('precipitation_unit', 'inch')
  }
  return `${FORECAST}?${p}`
}

/** Turns the raw response into what the page renders: the next 24 hours start at the current hour. */
export function toForecast(raw: ForecastResponse, units: Units): Forecast {
  const h = raw.hourly
  const currentHour = raw.current.time.slice(0, 13) // "2026-11-15T12"
  const start = Math.max(
    0,
    h.time.findIndex((t) => t.startsWith(currentHour)),
  )
  const next24: HourPoint[] = h.time.slice(start, start + 24).map((time, i) => ({
    time,
    label: time.slice(11, 16),
    temp: h.temperature_2m[start + i]!,
    precipProb: h.precipitation_probability[start + i] ?? 0,
    precip: h.precipitation[start + i] ?? 0,
    code: h.weather_code[start + i]!,
    isDay: h.is_day[start + i] === 1,
  }))
  const d = raw.daily
  const visibilityM = h.visibility[start] ?? 0
  return {
    timezone: raw.timezone,
    localTime: raw.current.time,
    current: {
      temp: raw.current.temperature_2m,
      feels: raw.current.apparent_temperature,
      humidity: raw.current.relative_humidity_2m,
      code: raw.current.weather_code,
      isDay: raw.current.is_day === 1,
      pressure: raw.current.pressure_msl,
      wind: raw.current.wind_speed_10m,
      windDir: raw.current.wind_direction_10m,
      gusts: raw.current.wind_gusts_10m,
      dewPoint: h.dew_point_2m[start] ?? 0,
      uv: h.uv_index[start] ?? 0,
      visibilityKm: visibilityM / 1000,
      precipProb: h.precipitation_probability[start] ?? 0,
    },
    next24,
    days: d.time.map((date, i) => ({
      date,
      code: d.weather_code[i]!,
      max: d.temperature_2m_max[i]!,
      min: d.temperature_2m_min[i]!,
      precipProb: d.precipitation_probability_max[i] ?? 0,
    })),
    sun: { sunrise: d.sunrise[0]!, sunset: d.sunset[0]!, daylightSec: d.daylight_duration[0] ?? 0 },
    units,
  }
}

export class WeatherApiError extends Error {}

/**
 * Server-side fetch. `revalidate: 600` caches each forecast URL for 10 minutes,
 * so popular cities are served from the cache instead of hitting Open-Meteo on every visit.
 */
export async function getForecast(lat: number, lon: number, units: Units): Promise<Forecast> {
  const res = await fetch(forecastUrl(lat, lon, units), { next: { revalidate: 600 } })
  if (!res.ok) throw new WeatherApiError(`Open-Meteo responded with ${res.status}`)
  return toForecast((await res.json()) as ForecastResponse, units)
}

export async function getAirQuality(
  lat: number,
  lon: number,
): Promise<{ aqi: number; pm25: number } | null> {
  try {
    const p = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      current: 'us_aqi,pm2_5',
    })
    const res = await fetch(`${AIR}?${p}`, { next: { revalidate: 600 } })
    if (!res.ok) return null
    const json = (await res.json()) as { current?: { us_aqi?: number; pm2_5?: number } }
    if (typeof json.current?.us_aqi !== 'number') return null
    return { aqi: json.current.us_aqi, pm25: json.current.pm2_5 ?? 0 }
  } catch {
    return null // Air quality is a bonus tile; the page still works without it.
  }
}

export interface GeoResult {
  id: number
  name: string
  latitude: number
  longitude: number
  country?: string
  country_code?: string
  admin1?: string
}

export function geocodingUrl(query: string, count = 6): string {
  const p = new URLSearchParams({
    name: query,
    count: String(count),
    language: 'en',
    format: 'json',
  })
  return `${GEO}?${p}`
}

/** Finds the proper name and country for a slug + coordinates (cached for a day). */
export async function findPlace(name: string, lat: number, lon: number): Promise<GeoResult | null> {
  try {
    const res = await fetch(geocodingUrl(name, 10), { next: { revalidate: 86_400 } })
    if (!res.ok) return null
    const json = (await res.json()) as { results?: GeoResult[] }
    const near = (json.results ?? []).filter(
      (r) => Math.abs(r.latitude - lat) < 0.5 && Math.abs(r.longitude - lon) < 0.5,
    )
    return near[0] ?? null
  } catch {
    return null
  }
}
