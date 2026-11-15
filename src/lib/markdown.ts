export function wordCount(text: string): number {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`[\]()!-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length
}

export function readingTime(words: number): string {
  return `${Math.max(1, Math.round(words / 220))} min read`
}

/** "Day 03 — Converto cache!" → "day-03-converto-cache.md" */
export function fileName(title: string): string {
  const base = title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `${base || 'untitled-note'}.md`
}

/** Markdown file content for export: tags as front matter, then the note body. */
export function toMarkdownFile(note: { title: string; body: string; tags: string[] }): string {
  const front = note.tags.length
    ? `---\ntitle: ${JSON.stringify(note.title)}\ntags: [${note.tags.join(', ')}]\n---\n\n`
    : ''
  return `${front}${note.body.trimEnd()}\n`
}

/** First non-heading line, without Markdown symbols, for the card preview. */
export function excerpt(body: string, max = 180): string {
  const text = body
    .split('\n')
    .filter((l) => l.trim() && !l.trim().startsWith('#') && !l.trim().startsWith('```'))
    .join(' ')
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/[*_`>#]|- \[[ x]]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}
