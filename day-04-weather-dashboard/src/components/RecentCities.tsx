'use client'

import Link from 'next/link'
import { useMemo, useSyncExternalStore } from 'react'
import { cityHref, type Place, type Units } from '@/lib/city'
import { recentSnapshot, saveRecent, subscribeRecent } from '@/lib/recent'
import { Icon } from './Icon'

export function RecentCities({ units }: { units: Units }) {
  // `null` on the server and during hydration → render a skeleton (loading state).
  const raw = useSyncExternalStore(subscribeRecent, recentSnapshot, () => null)
  const list = useMemo<Place[] | null>(() => {
    if (raw === null) return null
    try {
      const parsed: unknown = JSON.parse(raw)
      return Array.isArray(parsed) ? (parsed as Place[]) : []
    } catch {
      return []
    }
  }, [raw])

  return (
    <section className="card flex flex-col gap-4 p-[22px]" aria-labelledby="recent-title">
      <div className="flex items-center justify-between">
        <h2 id="recent-title" className="label">
          Recent cities
        </h2>
        {list && list.length > 0 && (
          <button
            type="button"
            className="text-muted hover:text-fg text-sm underline"
            onClick={() => saveRecent([])}
          >
            Clear
          </button>
        )}
      </div>

      {list === null ? (
        <div className="flex gap-2" aria-busy="true">
          <span className="sr-only">Loading recent cities…</span>
          <div className="skeleton h-10 w-24" />
          <div className="skeleton h-10 w-28" />
          <div className="skeleton h-10 w-20" />
        </div>
      ) : list.length === 0 ? (
        <div className="border-line-2 rounded-[14px] border border-dashed p-5 text-center">
          <p className="font-semibold">No recent cities yet</p>
          <p className="text-muted text-sm">Cities you open will show up here for quick access.</p>
        </div>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {list.map((p) => (
            <li key={`${p.name}-${p.lat}-${p.lon}`}>
              <Link className="chip" href={cityHref(p, units)}>
                <Icon name="clock" size={16} />
                {p.name}
                {p.country && <span className="text-muted">· {p.country}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
