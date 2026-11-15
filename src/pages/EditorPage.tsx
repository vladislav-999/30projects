import { useEffect, useDeferredValue, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { EditorSkeleton } from '../components/EditorSkeleton'
import { Icon, type IconName } from '../components/Icon'
import { MarkdownEditor, type EditorHandle, type FormatAction } from '../components/MarkdownEditor'
import { Preview } from '../components/Preview'
import { createAutosaver, type SaveStatus } from '../lib/autosave'
import { db, normalizeTag, saveNote, type Note } from '../lib/db'
import { fileName, readingTime, toMarkdownFile, wordCount } from '../lib/markdown'
import { clockTime } from '../lib/time'
import { useDbStatus } from '../lib/useDb'

type View = 'write' | 'split' | 'preview'
type Draft = Pick<Note, 'title' | 'body' | 'tags' | 'pinned'>

const TOOLBAR: ({ action: FormatAction; icon: IconName; label: string } | 'sep')[] = [
  { action: 'heading', icon: 'heading', label: 'Heading' },
  { action: 'bold', icon: 'bold', label: 'Bold' },
  { action: 'italic', icon: 'italic', label: 'Italic' },
  'sep',
  { action: 'code', icon: 'code', label: 'Inline code' },
  { action: 'link', icon: 'link', label: 'Link' },
  { action: 'quote', icon: 'quote', label: 'Quote' },
  'sep',
  { action: 'list', icon: 'list', label: 'Bulleted list' },
  { action: 'checklist', icon: 'checklist', label: 'Checklist' },
  { action: 'image', icon: 'image', label: 'Image' },
]

const AUTOSAVE_MS = 600

export default function EditorPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { ready, error: dbError } = useDbStatus()
  const [state, setState] = useState<'loading' | 'missing' | 'ready'>('loading')
  const [draft, setDraft] = useState<Draft>({ title: '', body: '', tags: [], pinned: 0 })
  const [status, setStatus] = useState<SaveStatus>('saved')
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [view, setView] = useState<View>(() => (window.innerWidth < 900 ? 'write' : 'split'))
  const [cursor, setCursor] = useState({ line: 1, col: 1 })
  const [tagInput, setTagInput] = useState('')
  const editor = useRef<EditorHandle>(null)
  const draftRef = useRef(draft)

  // Load the note ONCE. The editor then owns the text; we only write back (no live re-sync,
  // which would move the cursor while typing).
  useEffect(() => {
    if (!ready) return
    let alive = true
    db.notes.get(id).then((n) => {
      if (!alive) return
      if (!n) return setState('missing')
      const d = { title: n.title, body: n.body, tags: n.tags, pinned: n.pinned }
      draftRef.current = d
      setDraft(d)
      setSavedAt(n.updatedAt)
      setState('ready')
    })
    return () => {
      alive = false
    }
  }, [id, ready])

  const saver = useMemo(
    () =>
      createAutosaver<Draft>(
        async (d) => setSavedAt(await saveNote(id, d)),
        AUTOSAVE_MS,
        setStatus,
      ),
    [id],
  )

  // Save immediately when leaving the page or hiding the tab.
  useEffect(() => {
    const onHide = () => document.visibilityState === 'hidden' && void saver.flush()
    document.addEventListener('visibilitychange', onHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      void saver.flush()
    }
  }, [saver])

  function update(patch: Partial<Draft>) {
    const next = { ...draftRef.current, ...patch }
    draftRef.current = next
    setDraft(next)
    saver.schedule(next)
  }

  function addTag(raw: string) {
    const tag = normalizeTag(raw)
    if (tag && !draft.tags.includes(tag)) update({ tags: [...draft.tags, tag] })
    setTagInput('')
  }

  function exportMd() {
    const blob = new Blob([toMarkdownFile(draft)], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName(draft.title)
    a.click()
    URL.revokeObjectURL(url)
  }

  async function remove() {
    if (!window.confirm(`Delete “${draft.title || 'Untitled note'}”? This cannot be undone.`))
      return
    saver.cancel()
    await db.notes.delete(id)
    navigate('/', { replace: true })
  }

  const deferredBody = useDeferredValue(draft.body)
  const words = useMemo(() => wordCount(deferredBody), [deferredBody])

  if (dbError) {
    return (
      <StateCard
        icon="alert"
        title="Can’t open local storage"
        text="Your browser blocked IndexedDB, so notes cannot be loaded."
      />
    )
  }
  if (state === 'missing') {
    return (
      <StateCard
        icon="file"
        title="This note doesn’t exist"
        text="It may have been deleted, or it was created in another browser."
      />
    )
  }
  if (state === 'loading') return <EditorSkeleton />

  const statusText =
    status === 'saving' || status === 'dirty'
      ? 'Saving…'
      : status === 'error'
        ? 'Couldn’t save · retry by typing'
        : `Saved locally${savedAt ? ` · ${clockTime(savedAt)}` : ''}`

  return (
    <main id="main" className="page">
      <div className="blob glow" aria-hidden="true" />
      <div className="editor-wrap">
        <div className="row between wrap gap-12">
          <div className="row gap-14 grow">
            <Link
              to="/"
              className="btn btn-icon"
              aria-label="All notes"
              onClick={() => void saver.flush()}
            >
              <Icon name="arrowLeft" />
            </Link>
            <input
              className="title-input"
              aria-label="Note title"
              placeholder="Untitled note"
              value={draft.title}
              onChange={(e) => update({ title: e.target.value })}
            />
          </div>
          <div className="row gap-12 wrap">
            <span
              className={`status ${status === 'error' ? 'err' : ''}`}
              role="status"
              aria-live="polite"
            >
              <Icon name={status === 'error' ? 'alert' : 'check'} size={14} />
              {statusText}
            </span>
            <div className="seg" role="group" aria-label="Editor view">
              {(
                [
                  ['write', 'pen', 'Write'],
                  ['split', 'columns', 'Split'],
                  ['preview', 'eye', 'Preview'],
                ] as const
              ).map(([v, icon, label]) => (
                <button
                  key={v}
                  type="button"
                  className={v === 'split' ? 'split-btn' : undefined}
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                >
                  <Icon name={icon} size={16} />
                  {v === 'write' ? (
                    <>
                      <span className="hide-mobile">{label}</span>
                      <span className="show-mobile">Edit</span>
                    </>
                  ) : (
                    label
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="row gap-10 wrap">
          <span className="label row gap-8">
            <Icon name="hash" size={14} />
            Tags
          </span>
          {draft.tags.map((t) => (
            <span key={t} className="tag removable">
              #{t}
              <button
                type="button"
                aria-label={`Remove #${t}`}
                onClick={() => update({ tags: draft.tags.filter((x) => x !== t) })}
              >
                <Icon name="x" size={12} />
              </button>
            </span>
          ))}
          <label className="field tag-field">
            <Icon name="plus" size={14} />
            <span className="sr-only">Add tag</span>
            <input
              placeholder="Add tag"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault()
                  addTag(tagInput)
                } else if (e.key === 'Backspace' && !tagInput && draft.tags.length) {
                  update({ tags: draft.tags.slice(0, -1) })
                }
              }}
              onBlur={() => tagInput && addTag(tagInput)}
            />
          </label>
          <div className="row gap-6 push-right">
            <button
              type="button"
              className="btn btn-ghost"
              aria-pressed={draft.pinned === 1}
              onClick={() => update({ pinned: draft.pinned ? 0 : 1 })}
            >
              <Icon name="pin" size={16} />
              {draft.pinned ? 'Pinned' : 'Pin'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={exportMd}>
              <Icon name="download" size={16} />
              Export .md
            </button>
            <button type="button" className="btn btn-ghost danger" onClick={remove}>
              <Icon name="trash" size={16} />
              <span className="sr-only">Delete note</span>
            </button>
          </div>
        </div>

        <section className="glass editor-panel" aria-label="Editor">
          <div className="toolbar-row">
            <div role="toolbar" aria-label="Formatting" className="row toolbar">
              {TOOLBAR.map((b, i) =>
                b === 'sep' ? (
                  <span key={`sep-${i}`} className="sep" aria-hidden="true" />
                ) : (
                  <button
                    key={b.action}
                    type="button"
                    className="tool"
                    aria-label={b.label}
                    title={b.label}
                    disabled={view === 'preview'}
                    onClick={() => editor.current?.format(b.action)}
                  >
                    <Icon name={b.icon} size={18} />
                  </button>
                ),
              )}
            </div>
            <span className="mono muted small stats">
              {words} WORDS · LN {cursor.line}, COL {cursor.col} · MARKDOWN
            </span>
          </div>
          <div className={`panes view-${view}`}>
            <div className="pane source">
              <MarkdownEditor
                ref={editor}
                initialValue={draft.body}
                label="Note text in Markdown"
                onChange={(body) => update({ body })}
                onCursor={(line, col) => setCursor({ line, col })}
              />
            </div>
            <div className="pane preview" aria-label="Preview">
              <div className="row between preview-head">
                <span className="label">Preview</span>
                <span className="mono muted small">{readingTime(words)}</span>
              </div>
              <Preview source={deferredBody} />
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

function StateCard({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  return (
    <main id="main" className="page">
      <div className="card state narrow" role="alert">
        <span className="iconbox">
          <Icon name={icon} />
        </span>
        <h1>{title}</h1>
        <p className="muted">{text}</p>
        <Link to="/" className="btn btn-primary">
          Back to all notes
        </Link>
      </div>
    </main>
  )
}
