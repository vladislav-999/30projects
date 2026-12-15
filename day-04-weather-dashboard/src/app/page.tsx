import Link from 'next/link'
import { CitySearch } from '@/components/CitySearch'
import { Icon } from '@/components/Icon'
import { RecentCities } from '@/components/RecentCities'
import { UnitsToggle } from '@/components/UnitsToggle'
import { POPULAR, cityHref, type Units } from '@/lib/city'

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const units: Units = (await searchParams).units === 'imperial' ? 'imperial' : 'metric'

  return (
    <main id="main" className="relative z-[1] flex justify-center px-5 pt-8 md:pt-16">
      <div
        className="blob top-[-280px] left-1/2 hidden size-[900px] -translate-x-1/2 md:block"
        aria-hidden="true"
      />
      <div className="relative flex w-full max-w-[760px] flex-col gap-6">
        <div className="flex flex-col gap-3">
          <p className="label">Weather for any city</p>
          <h1 className="display text-[52px] uppercase md:text-[88px]">
            Where to <span className="text-ink">check?</span>
          </h1>
          <p className="text-muted max-w-[520px]">
            Search a city to see the current weather, a 24-hour chart and a 7-day forecast. Every
            city has its own link you can share.
          </p>
        </div>

        <CitySearch units={units} />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <ul className="flex flex-wrap gap-2" aria-label="Popular cities">
            {POPULAR.map((p) => (
              <li key={p.name}>
                <Link className="chip" href={cityHref(p, units)}>
                  <Icon name="pin" size={16} />
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
          <UnitsToggle
            units={units}
            hrefFor={(u) => (u === 'imperial' ? '/?units=imperial' : '/')}
          />
        </div>

        <RecentCities units={units} />
      </div>
    </main>
  )
}
