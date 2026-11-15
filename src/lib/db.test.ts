import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { InkdownDB, createNote, listNotes, matchesSearch, normalizeTag, tagCounts } from './db'

describe('notes in IndexedDB', () => {
  it('queries notes by tag through the multi-entry index, pinned first', async () => {
    const store = new InkdownDB(`test-${crypto.randomUUID()}`)
    await createNote({ title: 'A', tags: ['work'], updatedAt: 1 }, store)
    await createNote({ title: 'B', tags: ['work', 'ideas'], updatedAt: 3 }, store)
    await createNote({ title: 'C', tags: ['ideas'], updatedAt: 2 }, store)
    await createNote({ title: 'D', tags: ['work'], pinned: 1, updatedAt: 0 }, store)

    expect((await listNotes('work', store)).map((n) => n.title)).toEqual(['D', 'B', 'A'])
    expect((await listNotes(null, store)).map((n) => n.title)).toEqual(['D', 'B', 'C', 'A'])
    expect(await tagCounts(store)).toEqual([
      { tag: 'work', count: 3 },
      { tag: 'ideas', count: 2 },
    ])
  })

  it('normalizes tags and searches title, body and tags', () => {
    expect(normalizeTag('  #React Native ')).toBe('react-native')
    const note = { title: 'Converto cache', body: 'Use IndexedDB', tags: ['30days'] }
    expect(matchesSearch(note, 'indexeddb')).toBe(true)
    expect(matchesSearch(note, '#30days')).toBe(true)
    expect(matchesSearch(note, 'redis')).toBe(false)
  })
})
