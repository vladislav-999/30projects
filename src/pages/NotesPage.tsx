import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Icon } from '../components/Icon'
import { createNote, db, listNotes, matchesSearch, tagCounts } from '../lib/db'
import { excerpt } from '../lib/markdown'
import { formatBytes, relativeLabel } from '../lib/time'
import { useDbStatus, useStorageUsage } from '../lib/useDb'

export default function NotesPage() {
  const { ready, error } = useDbStatus()
  const [params, setParams] = useSearchParams()
  const tag = params.get('tag')
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const usage = useStorageUsage()

  // Tag filter uses the `*tags` index; text search runs on the (small) result in memory.
  const notes = useLiveQuery(async () => (ready ? listNotes(tag) : undefined), [ready, tag])
  const tags = useLiveQuery(async () => (ready ? tagCounts() : undefined), [ready])
  const total = useLiveQuery(async () => (ready ? db.notes.count() : undefined), [ready])
  const visible = useMemo(() => notes?.filter((n) => matchesSearch(n, query)), [notes, query])

  // "/" focuses search, like the design's keyboard hint.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.key === '/' && !t.closest('input, textarea, [contenteditable]')) {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  async function onNew() {
    const id = await createNote({ tags: tag ? [tag] : [] })
    navigate(`/note/${id}`)
  }

  const setTag = (t: string | null) => setParams(t ? { tag: t } : {}, { replace: true })
  const loading = !error && (notes === undefined || tags === undefined)

  return (
    <main id="main" className="page">
      <div className="blob glow" aria-hidden="true" />
      <div className="list-wrap">
        <div className="list-head">
          <div>
            <h1 className="display page-title">Notes</h1>
            <p className="mono muted meta">
              {total ?? '–'} {total === 1 ? 'NOTE' : 'NOTES'} · {tags?.length ?? '–'}{' '}
              {tags?.length === 1 ? 'TAG' : 'TAGS'} · STORED IN THIS BROWSER
            </p>
          </div>
          <div className="row gap-12 head-actions">
            <label className="field search">
              <Icon name="search" />
              <span className="sr-only">Search notes</span>
              <input
                ref={searchRef}
                type="search"
                placeholder="Search notes…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <span className="kbd" aria-hidden="true">
                /
              </span>
            </label>
            <button
              type="button"
              className="btn btn-primary new-btn"
              onClick={onNew}
              disabled={!ready}
            >
              <Icon name="plus" />
              New note
            </button>
          </div>
        </div>

        {error ? (
          <div className="card state" role="alert">
            <span className="iconbox">
              <Icon name="alert" />
            </span>
            <h2>Can’t open local storage</h2>
            <p className="muted">
              Your browser blocked IndexedDB (this can happen in private mode). Inkdown needs it to
              save notes on this device.
            </p>
            <p className="mono muted small">{error}</p>
          </div>
        ) : (
          <>
            <div className="chips" role="group" aria-label="Filter by tag">
              <button
                type="button"
                className="chip"
                aria-pressed={!tag}
                onClick={() => setTag(null)}
              >
                All<span className="n">{total ?? ''}</span>
              </button>
              {tags?.map((t) => (
                <button
                  key={t.tag}
                  type="button"
                  className="chip"
                  aria-pressed={tag === t.tag}
                  onClick={() => setTag(tag === t.tag ? null : t.tag)}
                >
                  #{t.tag}
                  <span className="n">{t.count}</span>
                </button>
              ))}
            </div>

            {loading ? (
              <div className="grid" aria-busy="true">
                <span className="sr-only">Loading notes…</span>
                {[0, 1, 2].map((i) => (
                  <div key={i} className="skeleton note-skeleton" />
                ))}
              </div>
            ) : visible && visible.length > 0 ? (
              <ul className="grid">
                {visible.map((n) => (
                  <li key={n.id}>
                    <Link to={`/note/${n.id}`} className="card note-card">
                      <div className="row between">
                        <span className="mono muted small">{relativeLabel(n.updatedAt)}</span>
                        {n.pinned === 1 && (
                          <span className="ink pinned">
                            <Icon name="pin" size={14} /> PINNED
                          </span>
                        )}
                      </div>
                      <h2 className="note-title">{n.title || 'Untitled note'}</h2>
                      <p className="muted excerpt">{excerpt(n.body) || 'Empty note'}</p>
                      {n.tags.length > 0 && (
                        <div className="row gap-6 wrap tags">
                          {n.tags.map((t) => (
                            <span key={t} className="tag">
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="card state">
                <span className="iconbox">
                  <Icon name="file" />
                </span>
                {total === 0 ? (
                  <>
                    <h2>No notes yet</h2>
                    <p className="muted">
                      Write your first note. It stays in this browser, nothing is uploaded.
                    </p>
                    <button type="button" className="btn btn-primary" onClick={onNew}>
                      <Icon name="plus" /> New note
                    </button>
                  </>
                ) : (
                  <>
                    <h2>No notes match</h2>
                    <p className="muted">
                      Nothing found for {query ? `“${query}”` : ''} {tag ? `in #${tag}` : ''}.
                    </p>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        setQuery('')
                        setTag(null)
                      }}
                    >
                      Clear filters
                    </button>
                  </>
                )}
              </div>
            )}

            <div className="row between mono muted small list-foot">
              <span className="row gap-8">
                <Icon name="database" size={14} /> Saved locally · IndexedDB
                {usage ? ` · ${formatBytes(usage)}` : ''}
              </span>
              <span>Pinned first, then last edited</span>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
