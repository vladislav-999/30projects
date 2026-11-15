import type { Metadata } from 'next'
import Link from 'next/link'
import { ChartCard } from '@/components/ChartCard'
import { Icon } from '@/components/Icon'
import { RememberCity } from '@/components/RememberCity'
import { Tile } from '@/components/Tile'
import { UnitsToggle } from '@/components/UnitsToggle'
import { cityHref, parseCityParams, unslugify, type Place } from '@/lib/city'
import {
  aqiLevel,
  clock,
  compass,
  compassName,
  duration,
  longDate,
  precipUnit,
  speedUnit,
  temp,
  uvLevel,
  weekday,
} from '@/lib/format'
import { findPlace, getAirQuality, getForecast } from '@/lib/weather'
import { describeWeather } from '@/lib/wmo'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

async function resolvePlace(slug: string, lat: number, lon: number): Promise<Place> {
  const fallback = unslugify(slug)
  if (slug === 'my-location') return { name: 'My location', lat, lon }
  const match = await findPlace(fallback, lat, lon)
  return match
    ? {
        name: match.name,
        lat,
        lon,
        country: match.country,
        admin1: match.admin1,
        countryCode: match.country_code,
      }
    : { name: fallback, lat, lon }
}

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { slug } = await params
  const name = unslugify(slug)
  return {
    title: `${name} weather`,
    description: `Current weather and 7-day forecast for ${name}.`,
  }
}

export default async function CityPage({ params, searchParams }: Props) {
  const { slug } = await params
  const query = parseCityParams(await searchParams)

  if (!query) {
    return (
      <main id="main" className="relative z-[1] flex justify-center px-5 pt-16">
        <div className="card flex w-full max-w-[480px] flex-col items-center gap-3 p-10 text-center">
          <span className="iconbox">
            <Icon name="pin" />
          </span>
          <h1 className="text-lg font-semibold">This link is missing the city’s location</h1>
          <p className="text-muted text-sm">
            A forecast link needs coordinates, like{' '}
            <code className="font-mono">/city/kyiv?lat=50.45&amp;lon=30.52</code>.
          </p>
          <Link href="/" className="btn btn-primary mt-2">
            Search for {unslugify(slug)}
          </Link>
        </div>
      </main>
    )
  }

  const { lat, lon, units } = query
  // Fetched on the server, in parallel. Errors bubble up to error.tsx (API down / offline).
  const [forecast, place, air] = await Promise.all([
    getForecast(lat, lon, units),
    resolvePlace(slug, lat, lon),
    getAirQuality(lat, lon),
  ])

  const c = forecast.current
  const now = describeWeather(c.code, c.isDay)
  const today = forecast.days[0]!
  const spd = speedUnit(units)
  const unitSymbol = units === 'imperial' ? '°F' : '°C'
  const low = forecast.next24.reduce((a, b) => (b.temp < a.temp ? b : a), forecast.next24[0]!)
  const high = forecast.next24.reduce((a, b) => (b.temp > a.temp ? b : a), forecast.next24[0]!)
  const uv = uvLevel(c.uv)
  const next12 = forecast.next24.slice(0, 12)
  const rainPeak = next12.reduce((a, b) => (b.precipProb > a.precipProb ? b : a), next12[0]!)
  const rainTotal = next12.reduce((s, h) => s + h.precip, 0)
  const visibility = units === 'imperial' ? c.visibilityKm * 0.621 : c.visibilityKm
  const allMin = Math.min(...forecast.days.map((d) => d.min))
  const allMax = Math.max(...forecast.days.map((d) => d.max))
  const range = allMax - allMin || 1
  const coords = `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'} ${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`
  const share = cityHref(place, units)

  return (
    <main id="main" className="relative z-[1] flex justify-center px-5 pt-6 md:pt-10">
      <RememberCity place={{ name: place.name, lat, lon, country: place.country }} />
      <div
        className="blob top-[-300px] left-1/2 hidden size-[900px] -translate-x-1/2 md:block"
        aria-hidden="true"
      />

      <div className="relative flex w-full max-w-[1200px] flex-col gap-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href={units === 'imperial' ? '/?units=imperial' : '/'}
              className="btn w-12 px-0"
              aria-label="Back to search"
            >
              <Icon name="arrowLeft" />
            </Link>
            <div>
              <h1 className="display text-[40px] uppercase md:text-[64px]">
                {place.name}
                {place.country && (
                  <span className="text-ink"> · {place.countryCode ?? place.country}</span>
                )}
              </h1>
              <p className="text-muted font-mono text-xs md:text-sm">
                {coords} · {longDate(forecast.localTime)} · {clock(forecast.localTime)} LOCAL
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="status" role="status">
              <span className="status-dot" />
              Updated {clock(forecast.localTime)}
            </span>
            <UnitsToggle units={units} hrefFor={(u) => cityHref(place, u)} />
          </div>
        </div>

        {/* Current + 24h chart */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <section className="glass flex flex-col gap-6 p-6 md:p-8" aria-labelledby="now-title">
            <h2 id="now-title" className="sr-only">
              Current weather
            </h2>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="display text-[104px] md:text-[150px]">{temp(c.temp)}</span>
              <div className="flex flex-col gap-1">
                <Icon name={now.icon} size={40} className="text-ink" />
                <span className="text-xl font-semibold">{now.label}</span>
                <span className="text-muted font-mono text-xs">
                  FEELS {temp(c.feels)} · H {temp(today.max)} · L {temp(today.min)}
                </span>
              </div>
            </div>
            <dl className="grid grid-cols-3 gap-2">
              {[
                { icon: 'wind' as const, label: 'Wind', value: `${Math.round(c.wind)} ${spd}` },
                { icon: 'droplet' as const, label: 'Humidity', value: `${c.humidity}%` },
                { icon: 'umbrella' as const, label: 'Rain', value: `${c.precipProb}%` },
              ].map((s) => (
                <div
                  key={s.label}
                  className="border-line bg-surface-2 flex flex-col gap-1 rounded-[14px] border p-3"
                >
                  <Icon name={s.icon} size={18} className="text-ink" />
                  <dt className="text-muted text-sm">{s.label}</dt>
                  <dd className="font-mono text-sm font-bold">{s.value}</dd>
                </div>
              ))}
            </dl>
            <p className="text-muted flex min-w-0 items-center gap-2 text-sm">
              <Icon name="link" size={16} />
              Share:{' '}
              <Link href={share} className="text-ink truncate font-mono underline">
                {share}
              </Link>
            </p>
          </section>

          <section className="card flex flex-col gap-3 p-6" aria-labelledby="hours-title">
            <div className="flex items-center justify-between">
              <h2 id="hours-title" className="label">
                Next 24 hours · {unitSymbol}
              </h2>
              <p className="text-ink font-mono text-xs">
                Low {temp(low.temp)} at {low.label}
              </p>
            </div>
            <ChartCard
              data={forecast.next24}
              unit="°"
              summary={`Temperature over the next 24 hours, from ${temp(low.temp)} at ${low.label} to ${temp(high.temp)} at ${high.label}`}
            />
            <ol className="grid grid-cols-6 gap-1 sm:grid-cols-12" aria-label="Hourly conditions">
              {next12.map((h) => {
                const w = describeWeather(h.code, h.isDay)
                return (
                  <li
                    key={h.time}
                    className="flex flex-col items-center gap-1 py-1"
                    title={w.label}
                  >
                    <span className="text-muted font-mono text-[11px]">{h.label.slice(0, 2)}</span>
                    <Icon name={w.icon} size={18} className="text-ink" />
                    <span className="font-mono text-xs">{temp(h.temp)}</span>
                    <span className="sr-only">{w.label}</span>
                  </li>
                )
              })}
            </ol>
          </section>
        </div>

        {/* 7-day forecast */}
        <section className="card flex flex-col gap-4 p-6" aria-labelledby="week-title">
          <div className="flex items-center justify-between">
            <h2 id="week-title" className="label">
              7-day forecast
            </h2>
            <p className="text-muted font-mono text-xs">
              {forecast.days[0]!.date.slice(5)} – {forecast.days.at(-1)!.date.slice(5)}
            </p>
          </div>
          <ol className="grid grid-cols-1 gap-2 sm:grid-cols-7">
            {forecast.days.map((d, i) => {
              const w = describeWeather(d.code)
              return (
                <li
                  key={d.date}
                  className={`flex items-center gap-3 rounded-[14px] border p-3 sm:flex-col sm:gap-2 sm:py-4 ${
                    i === 0
                      ? 'border-transparent [background:linear-gradient(var(--surface-2),var(--surface-2))_padding-box,var(--grad)_border-box]'
                      : 'border-line bg-surface-2'
                  }`}
                >
                  <span className="w-12 font-mono text-xs uppercase sm:w-auto">
                    {weekday(d.date, i)}
                  </span>
                  <Icon name={w.icon} size={22} className="text-ink" />
                  <span className="sr-only">{w.label}, </span>
                  <span className="display text-[28px]">{temp(d.max)}</span>
                  <span className="text-muted font-mono text-sm">{temp(d.min)}</span>
                  {/* Temperature range bar (mobile row layout) */}
                  <span
                    className="bg-bg relative ml-auto h-1.5 w-24 rounded-full sm:hidden"
                    aria-hidden="true"
                  >
                    <span
                      className="bg-acc absolute h-full rounded-full"
                      style={{
                        left: `${((d.min - allMin) / range) * 100}%`,
                        right: `${((allMax - d.max) / range) * 100}%`,
                      }}
                    />
                  </span>
                  {d.precipProb > 20 && (
                    <span className="text-ink font-mono text-[11px]">{d.precipProb}% rain</span>
                  )}
                </li>
              )
            })}
          </ol>
        </section>

        {/* Detail tiles */}
        <h2 className="label mt-2">Details</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Tile
            icon="wind"
            title="Wind"
            value={String(Math.round(c.wind))}
            unit={`${spd} ${compass(c.windDir)}`}
            note={`Gusts up to ${Math.round(c.gusts)} ${spd}`}
          >
            <div
              className="border-line-2 relative mx-auto grid size-20 place-items-center rounded-full border"
              role="img"
              aria-label={`Wind from the ${compassName(c.windDir)}`}
            >
              <span className="text-muted absolute top-1 font-mono text-[10px]">N</span>
              <span className="text-muted absolute bottom-1 font-mono text-[10px]">S</span>
              <span className="text-muted absolute left-1.5 font-mono text-[10px]">W</span>
              <span className="text-muted absolute right-1.5 font-mono text-[10px]">E</span>
              {/* Arrow points where the wind blows TO (from + 180°). */}
              <Icon
                name="navigation"
                size={22}
                className="text-ink"
                style={{ transform: `rotate(${c.windDir + 180 - 45}deg)` }}
              />
            </div>
          </Tile>
          <Tile
            icon="droplet"
            title="Humidity"
            value={String(c.humidity)}
            unit="%"
            meter={c.humidity / 100}
            note={`Dew point ${temp(c.dewPoint)}`}
          />
          <Tile
            icon="sun"
            title="UV index"
            value={String(Math.round(c.uv))}
            unit={uv.label.toUpperCase()}
            meter={c.uv / 11}
            note={uv.advice}
          />
          <Tile
            icon="thermo"
            title="Feels like"
            value={temp(c.feels)}
            note={
              c.feels < c.temp - 1
                ? 'Wind makes it feel colder'
                : c.feels > c.temp + 1
                  ? 'Humidity makes it feel warmer'
                  : 'Close to the real temperature'
            }
          />
          <Tile
            icon="gauge"
            title="Pressure"
            value={String(Math.round(c.pressure))}
            unit="hPa"
            meter={(c.pressure - 960) / 80}
            note={
              c.pressure > 1020
                ? 'High pressure: usually settled weather'
                : c.pressure < 1000
                  ? 'Low pressure: unsettled weather'
                  : 'Normal pressure'
            }
          />
          <Tile
            icon="eye"
            title="Visibility"
            value={visibility >= 10 ? String(Math.round(visibility)) : visibility.toFixed(1)}
            unit={units === 'imperial' ? 'mi' : 'km'}
            note={
              c.visibilityKm >= 10
                ? 'Clear view'
                : c.visibilityKm >= 2
                  ? 'Light haze'
                  : 'Poor visibility'
            }
          />
          <Tile
            icon="leaf"
            title="Air quality"
            value={air ? String(air.aqi) : '—'}
            unit={air ? 'US AQI' : undefined}
            meter={air ? air.aqi / 200 : undefined}
            note={
              air
                ? `${aqiLevel(air.aqi)} · PM2.5 ${air.pm25.toFixed(0)} µg/m³`
                : 'Air quality data is not available here'
            }
          />
          <Tile icon="sunrise" title="Sun" note={`Daylight ${duration(forecast.sun.daylightSec)}`}>
            <div className="flex justify-between">
              <div>
                <p className="label flex items-center gap-1">
                  <Icon name="sunrise" size={14} />
                  Sunrise
                </p>
                <p className="display text-[32px]">{clock(forecast.sun.sunrise)}</p>
              </div>
              <div className="text-right">
                <p className="label flex items-center justify-end gap-1">
                  <Icon name="sunset" size={14} />
                  Sunset
                </p>
                <p className="display text-[32px]">{clock(forecast.sun.sunset)}</p>
              </div>
            </div>
          </Tile>
          <Tile
            icon="umbrella"
            title="Precipitation · next 12 h"
            className="sm:col-span-2 lg:col-span-4"
            note={
              rainPeak.precipProb > 0
                ? `Chance of rain peaks at ${rainPeak.precipProb}% around ${rainPeak.label} · ${rainTotal.toFixed(1)} ${precipUnit(units)} total`
                : 'No rain expected in the next 12 hours'
            }
          >
            <div
              className="flex h-24 items-end gap-1.5"
              role="img"
              aria-label={`Chance of rain by hour: ${next12.map((h) => `${h.label} ${h.precipProb}%`).join(', ')}`}
            >
              {next12.map((h) => (
                <div key={h.time} className="flex flex-1 flex-col items-center justify-end gap-1.5">
                  <div
                    className={`w-full rounded-md ${h.precipProb ? 'bg-acc' : 'bg-line'}`}
                    style={{ height: `${Math.max(4, h.precipProb * 0.7)}px` }}
                  />
                  <span className="text-muted font-mono text-[10px]">{h.label.slice(0, 2)}</span>
                </div>
              ))}
            </div>
          </Tile>
        </div>
      </div>
    </main>
  )
}
