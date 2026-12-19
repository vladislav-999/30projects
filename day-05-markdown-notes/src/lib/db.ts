import Dexie, { type EntityTable } from 'dexie'

export interface Note {
  id: string
  title: string
  body: string
  tags: string[]
  /** 1 = pinned, 0 = not (numbers are indexable, booleans are not). */
  pinned: 0 | 1
  createdAt: number
  updatedAt: number
}

/**
 * IndexedDB instead of localStorage: no 5 MB limit, async (never blocks typing),
 * and real indexes. `*tags` is a multi-entry index, so "all notes tagged #work"
 * is an indexed lookup instead of a scan over every note.
 */
export class InkdownDB extends Dexie {
  notes!: EntityTable<Note, 'id'>

  constructor(name = 'inkdown') {
    super(name)
    this.version(1).stores({ notes: 'id, updatedAt, pinned, *tags' })
  }
}

export const db = new InkdownDB()

export function newId(): string {
  return crypto.randomUUID()
}

export function normalizeTag(raw: string): string {
  return raw
    .trim()
    .replace(/^#+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32)
}

export async function createNote(
  partial: Partial<Note> = {},
  store: InkdownDB = db,
): Promise<string> {
  const now = Date.now()
  const note: Note = {
    id: newId(),
    title: '',
    body: '',
    tags: [],
    pinned: 0,
    createdAt: now,
    updatedAt: now,
    ...partial,
  }
  await store.notes.add(note)
  return note.id
}

/** Writes the editable fields and returns the new `updatedAt`. */
export async function saveNote(
  id: string,
  fields: Pick<Note, 'title' | 'body' | 'tags' | 'pinned'>,
  store: InkdownDB = db,
): Promise<number> {
  const updatedAt = Date.now()
  await store.notes.update(id, { ...fields, updatedAt })
  return updatedAt
}

/** Notes with a tag (indexed query) or all notes, pinned first, then most recently edited. */
export async function listNotes(tag: string | null, store: InkdownDB = db): Promise<Note[]> {
  const notes = tag
    ? await store.notes.where('tags').equals(tag).toArray()
    : await store.notes.orderBy('updatedAt').reverse().toArray()
  return notes.sort((a, b) => b.pinned - a.pinned || b.updatedAt - a.updatedAt)
}

export async function tagCounts(store: InkdownDB = db): Promise<{ tag: string; count: number }[]> {
  const keys = await store.notes.orderBy('tags').keys()
  const counts = new Map<string, number>()
  for (const k of keys) counts.set(String(k), (counts.get(String(k)) ?? 0) + 1)
  return [...counts]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

export function matchesSearch(note: Pick<Note, 'title' | 'body' | 'tags'>, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return (
    note.title.toLowerCase().includes(q) ||
    note.body.toLowerCase().includes(q) ||
    note.tags.some((t) => `#${t}`.includes(q.startsWith('#') ? q : `#${q}`))
  )
}

const WELCOME = `# Welcome to Inkdown

Notes are written in **Markdown** and saved in *this browser* (IndexedDB). Nothing leaves your device.

## Try it

- [x] Open this note
- [ ] Switch between **Write**, **Split** and **Preview**
- [ ] Add a tag below the title
- [ ] Export the note as a \`.md\` file

> Raw HTML works too, but it is cleaned with DOMPurify first. The script and the
> event handler below are removed before they can run:

<b onmouseover="alert('xss')">Hover me: nothing happens.</b> <script>alert('xss')</script>

<details><summary>Safe HTML like this is kept</summary>Hidden text.</details>

\`\`\`ts
const saved = await db.notes.put(note)
\`\`\`
`

/** Adds one example note the very first time the app opens. */
export async function seedIfFirstRun(store: InkdownDB = db): Promise<void> {
  if (localStorage.getItem('ink-seeded')) return
  localStorage.setItem('ink-seeded', '1')
  if ((await store.notes.count()) > 0) return
  await createNote(
    { title: 'Welcome to Inkdown', body: WELCOME, tags: ['inkdown', 'guide'], pinned: 1 },
    store,
  )
}
