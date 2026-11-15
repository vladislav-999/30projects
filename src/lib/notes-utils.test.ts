import { afterEach, describe, expect, it, vi } from 'vitest'
import { createAutosaver, type SaveStatus } from './autosave'
import { fileName, toMarkdownFile } from './markdown'

afterEach(() => vi.useRealTimers())

describe('autosave and export', () => {
  it('debounces autosave: one write with the latest text after typing stops', async () => {
    vi.useFakeTimers()
    const save = vi.fn<(v: string) => Promise<void>>(() => Promise.resolve())
    const statuses: SaveStatus[] = []
    const saver = createAutosaver(save, 500, (s) => statuses.push(s))

    saver.schedule('H')
    vi.advanceTimersByTime(200)
    saver.schedule('He')
    vi.advanceTimersByTime(200)
    saver.schedule('Hello')
    expect(save).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(500)
    expect(save).toHaveBeenCalledTimes(1)
    expect(save).toHaveBeenCalledWith('Hello')
    expect(statuses.at(-1)).toBe('saved')
  })

  it('exports a note as a .md file with tags in front matter', () => {
    expect(fileName('Day 03 — Converto offline cache!')).toBe('day-03-converto-offline-cache.md')
    expect(fileName('   ')).toBe('untitled-note.md')
    expect(
      toMarkdownFile({ title: 'Plan', body: '# Plan\n\n- one\n\n', tags: ['work', 'ideas'] }),
    ).toBe('---\ntitle: "Plan"\ntags: [work, ideas]\n---\n\n# Plan\n\n- one\n')
  })
})
