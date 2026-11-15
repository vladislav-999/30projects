'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { cityHref, type Units } from '@/lib/city'
import { SEARCH_DEBOUNCE_MS, debounce } from '@/lib/debounce'
import { geocodingUrl, type GeoResult } from '@/lib/weather'
import { Icon } from './Icon'

type State =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'results'; items: GeoResult[] }
  | { kind: 'empty' }
  | { kind: 'error'; offline: boolean }

export function CitySearch({ units }: { units: Units }) {
  const router = useRouter()
  const listId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  const [query, setQuery] = useState('')
  const [state, setState] = useState<State>({ kind: 'idle' })
  const [active, setActive] = useState(-1)
  const [open, setOpen] = useState(false)
  const [geo, setGeo] = useState<'idle' | 'locating' | 'denied' | 'unsupported'>('idle')

  // The geocoding API is called only after the user stops typing for 300 ms,
  // and any request still in flight is aborted, so fast typing never floods the API.
  const search = useMemo(
    () =>
      debounce(async (q: string) => {
        abortRef.current?.abort()
        const ctrl = new AbortController()
        abortRef.current = ctrl
        try {
          const res = await fetch(geocodingUrl(q), { signal: ctrl.signal })
          if (!res.ok) throw new Error(String(res.status))
          const json = (await res.json()) as { results?: GeoResult[] }
          const items = json.results ?? []
          setState(items.length ? { kind: 'results', items } : { kind: 'empty' })
          setActive(items.length ? 0 : -1)
        } catch (e) {
          if ((e as Error).name === 'AbortError') return
          setState({ kind: 'error', offline: !navigator.onLine })
        }
      }, SEARCH_DEBOUNCE_MS),
    [],
  )

  useEffect(() => () => search.cancel(), [search])

  // ⌘K / Ctrl+K focuses the search box.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function onChange(value: string) {
    setQuery(value)
    setOpen(true)
    if (value.trim().length < 2) {
      search.cancel()
      abortRef.current?.abort()
      setState({ kind: 'idle' })
      return
    }
    setState({ kind: 'loading' })
    search(value.trim())
  }

  function go(r: GeoResult) {
    setOpen(false)
    router.push(cityHref({ name: r.name, lat: r.latitude, lon: r.longitude }, units))
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    const items = state.kind === 'results' ? state.items : []
    if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault()
      setOpen(true)
      setActive((i) => (i + 1) % items.length)
    } else if (e.key === 'ArrowUp' && items.length) {
      e.preventDefault()
      setActive((i) => (i - 1 + items.length) % items.length)
    } else if (e.key === 'Enter' && items[active]) {
      e.preventDefault()
      go(items[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  function useMyLocation() {
    if (!('geolocation' in navigator)) return setGeo('unsupported')
    setGeo('locating')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeo('idle')
        router.push(
          cityHref(
            { name: 'My location', lat: pos.coords.latitude, lon: pos.coords.longitude },
            units,
          ),
        )
      },
      () => setGeo('denied'),
      { timeout: 10_000, maximumAge: 600_000 },
    )
  }

  const showList = open && state.kind !== 'idle'
  const items = state.kind === 'results' ? state.items : []

  return (
    <div className="relative">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="field rounded-row relative h-[60px] flex-1 px-5 focus-within:border-transparent focus-within:shadow-[0_0_0_4px_var(--acc-soft)] focus-within:[background:linear-gradient(var(--surface),var(--surface))_padding-box,var(--grad)_border-box]">
          <Icon name="search" />
          <label htmlFor="city-search" className="sr-only">
            Search city
          </label>
          <input
            ref={inputRef}
            id="city-search"
            type="text"
            role="combobox"
            aria-expanded={showList}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
            autoComplete="off"
            spellCheck={false}
            placeholder="Search city…"
            value={query}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            className="text-fg placeholder:text-muted min-w-0 flex-1 bg-transparent text-[17px] font-medium outline-none"
          />
          <span className="kbd hidden sm:inline">⌘K</span>
        </div>
        <button
          type="button"
          className="btn rounded-row h-[60px]"
          onClick={useMyLocation}
          disabled={geo === 'locating'}
        >
          <Icon name="locate" />
          {geo === 'locating' ? 'Locating…' : 'Use my location'}
        </button>
      </div>

      {geo === 'denied' && (
        <p role="alert" className="text-ink mt-3 text-sm">
          Location access was blocked. Allow it in your browser settings, or search by name.
        </p>
      )}
      {geo === 'unsupported' && (
        <p role="alert" className="text-ink mt-3 text-sm">
          Your browser cannot share its location. Search by name instead.
        </p>
      )}

      <div
        className={`card absolute inset-x-0 top-[calc(100%+8px)] z-20 overflow-hidden p-2 ${showList ? '' : 'hidden'}`}
      >
        <ul id={listId} role="listbox" aria-label="Matching cities">
          {items.map((r, i) => (
            <li
              key={r.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(r)}
              onMouseEnter={() => setActive(i)}
              className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 ${i === active ? 'bg-surface-2' : ''}`}
            >
              <Icon name="pin" size={18} className="text-ink" />
              <span className="font-semibold">{r.name}</span>
              <span className="text-muted truncate text-sm">
                {[r.admin1, r.country].filter(Boolean).join(', ')}
              </span>
            </li>
          ))}
        </ul>
        {state.kind === 'loading' && (
          <div className="flex flex-col gap-2 p-1" aria-busy="true">
            <span className="sr-only">Searching…</span>
            <div className="skeleton h-10" />
            <div className="skeleton h-10" />
          </div>
        )}
        {state.kind === 'empty' && (
          <p className="text-muted px-3 py-4 text-sm" role="status">
            No city called “{query.trim()}”. Check the spelling or try a bigger city nearby.
          </p>
        )}
        {state.kind === 'error' && (
          <p className="text-ink flex items-center gap-2 px-3 py-4 text-sm" role="alert">
            <Icon name={state.offline ? 'wifiOff' : 'alert'} size={18} />
            {state.offline
              ? "You're offline. Connect to search for cities."
              : 'City search is not responding. Try again.'}
          </p>
        )}
      </div>
    </div>
  )
}
