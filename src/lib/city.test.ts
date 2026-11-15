import { describe, expect, it } from 'vitest'
import { cityHref, parseCityParams, slugify, unslugify } from './city'

describe('city URLs', () => {
  it('builds a shareable link with slug, rounded coordinates and units', () => {
    expect(cityHref({ name: 'Kyiv', lat: 50.4501, lon: 30.5234 })).toBe(
      '/city/kyiv?lat=50.45&lon=30.52',
    )
    expect(cityHref({ name: 'São Paulo', lat: -23.55, lon: -46.63 }, 'imperial')).toBe(
      '/city/sao-paulo?lat=-23.55&lon=-46.63&units=imperial',
    )
    expect(slugify('New York')).toBe('new-york')
    expect(unslugify('new-york')).toBe('New York')
  })

  it('validates coordinates from the query string', () => {
    expect(parseCityParams({ lat: '50.45', lon: '30.52' })).toEqual({
      lat: 50.45,
      lon: 30.52,
      units: 'metric',
    })
    expect(parseCityParams({ lat: '50.45', lon: '30.52', units: 'imperial' })?.units).toBe(
      'imperial',
    )
    expect(parseCityParams({ lat: '95', lon: '30' })).toBeNull()
    expect(parseCityParams({ lat: 'abc', lon: '30' })).toBeNull()
    expect(parseCityParams({})).toBeNull()
  })
})
