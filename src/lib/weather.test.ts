import { describe, expect, it } from 'vitest'
import { toForecast, type ForecastResponse } from './weather'
import { describeWeather } from './wmo'

function fakeResponse(): ForecastResponse {
  const hours = Array.from({ length: 48 }, (_, i) => {
    const day = i < 24 ? '15' : '16'
    return `2026-11-${day}T${String(i % 24).padStart(2, '0')}:00`
  })
  const fill = <T>(fn: (i: number) => T) => hours.map((_, i) => fn(i))
  return {
    timezone: 'Europe/Kyiv',
    utc_offset_seconds: 7200,
    current: {
      time: '2026-11-15T14:15',
      temperature_2m: 7,
      relative_humidity_2m: 78,
      apparent_temperature: 4,
      is_day: 1,
      weather_code: 2,
      pressure_msl: 1018,
      wind_speed_10m: 14,
      wind_direction_10m: 315,
      wind_gusts_10m: 27,
    },
    hourly: {
      time: hours,
      temperature_2m: fill((i) => i),
      precipitation_probability: fill((i) => (i === 18 ? 45 : 0)),
      precipitation: fill(() => 0),
      weather_code: fill(() => 2),
      visibility: fill(() => 10_000),
      dew_point_2m: fill(() => 3),
      uv_index: fill(() => 1),
      is_day: fill(() => 1),
    },
    daily: {
      time: ['2026-11-15', '2026-11-16'],
      weather_code: [2, 61],
      temperature_2m_max: [9, 8],
      temperature_2m_min: [2, 4],
      sunrise: ['2026-11-15T07:14', '2026-11-16T07:15'],
      sunset: ['2026-11-15T16:13', '2026-11-16T16:12'],
      uv_index_max: [1, 1],
      precipitation_probability_max: [20, 60],
      daylight_duration: [32340, 32200],
    },
  }
}

describe('forecast view model', () => {
  it('starts the 24-hour series at the current local hour', () => {
    const f = toForecast(fakeResponse(), 'metric')
    expect(f.next24).toHaveLength(24)
    expect(f.next24[0]).toMatchObject({ time: '2026-11-15T14:00', label: '14:00', temp: 14 })
    expect(f.next24[23]!.time).toBe('2026-11-16T13:00')
    expect(f.current).toMatchObject({ temp: 7, visibilityKm: 10, dewPoint: 3 })
    expect(f.days[1]).toMatchObject({ date: '2026-11-16', max: 8, min: 4, precipProb: 60 })
  })

  it('maps WMO weather codes to labels and day/night icons', () => {
    expect(describeWeather(0, true)).toEqual({ label: 'Clear sky', icon: 'sun' })
    expect(describeWeather(0, false)).toEqual({ label: 'Clear night', icon: 'moon' })
    expect(describeWeather(63).icon).toBe('rain')
    expect(describeWeather(95).label).toBe('Thunderstorm')
  })
})
