import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { EditorSelection, EditorState } from '@codemirror/state'
import {
  EditorView,
  drawSelection,
  highlightActiveLine,
  keymap,
  lineNumbers,
  placeholder,
} from '@codemirror/view'
import { tags as t } from '@lezer/highlight'
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

export type FormatAction =
  'heading' | 'bold' | 'italic' | 'code' | 'link' | 'quote' | 'list' | 'checklist' | 'image'

export interface EditorHandle {
  format: (action: FormatAction) => void
  focus: () => void
}

interface Props {
  initialValue: string
  onChange: (value: string) => void
  onCursor: (line: number, col: number) => void
  label: string
}

// Colours come from the design tokens, so the editor follows dark/light mode automatically.
const theme = EditorView.theme({
  '&': { height: '100%', fontSize: '14px', backgroundColor: 'transparent', color: 'var(--text)' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.75', overflow: 'auto' },
  '.cm-content': { padding: '20px 16px 40px 4px', caretColor: 'var(--ink)' },
  '.cm-gutters': {
    backgroundColor: 'transparent',
    border: 'none',
    color: 'var(--muted)',
    opacity: '0.6',
  },
  '.cm-activeLine': { backgroundColor: 'color-mix(in srgb, var(--surface-2) 70%, transparent)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--text)' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection': {
    backgroundColor: 'var(--acc-soft) !important',
  },
  '.cm-cursor': { borderLeftColor: 'var(--ink)', borderLeftWidth: '2px' },
  '&.cm-focused': { outline: 'none' },
  '.cm-placeholder': { color: 'var(--muted)' },
})

const highlight = HighlightStyle.define([
  { tag: t.heading, color: 'var(--ink)', fontWeight: '700' },
  { tag: t.strong, fontWeight: '700' },
  { tag: t.emphasis, fontStyle: 'italic' },
  { tag: [t.processingInstruction, t.punctuation, t.contentSeparator], color: 'var(--muted)' },
  { tag: [t.monospace, t.keyword], color: 'var(--code)' },
  { tag: [t.link, t.url], color: 'var(--ink)', textDecoration: 'underline' },
  { tag: t.quote, color: 'var(--muted)' },
])

/** Wrap the selection (or insert a template) for the toolbar buttons. */
function applyFormat(view: EditorView, action: FormatAction) {
  const wrap: Partial<Record<FormatAction, [string, string, string]>> = {
    bold: ['**', '**', 'bold text'],
    italic: ['*', '*', 'italic text'],
    code: ['`', '`', 'code'],
    link: ['[', '](https://)', 'link text'],
    image: ['![', '](https://)', 'alt text'],
  }
  const prefix: Partial<Record<FormatAction, string>> = {
    heading: '## ',
    quote: '> ',
    list: '- ',
    checklist: '- [ ] ',
  }
  const w = wrap[action]
  if (w) {
    view.dispatch(
      view.state.changeByRange((range) => {
        const text = view.state.sliceDoc(range.from, range.to) || w[2]
        const insert = `${w[0]}${text}${w[1]}`
        return {
          changes: { from: range.from, to: range.to, insert },
          range: EditorSelection.range(
            range.from + w[0].length,
            range.from + w[0].length + text.length,
          ),
        }
      }),
    )
  } else {
    const p = prefix[action] ?? ''
    view.dispatch(
      view.state.changeByRange((range) => {
        const line = view.state.doc.lineAt(range.from)
        return {
          changes: { from: line.from, insert: p },
          range: EditorSelection.cursor(range.head + p.length),
        }
      }),
    )
  }
  view.focus()
}

export const MarkdownEditor = forwardRef<EditorHandle, Props>(function MarkdownEditor(
  { initialValue, onChange, onCursor, label },
  ref,
) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const cb = useRef({ onChange, onCursor })
  useEffect(() => {
    cb.current = { onChange, onCursor }
  })

  useEffect(() => {
    if (!host.current) return
    const v = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: initialValue,
        extensions: [
          lineNumbers(),
          history(),
          drawSelection(),
          highlightActiveLine(),
          EditorView.lineWrapping,
          markdown({ base: markdownLanguage }),
          syntaxHighlighting(highlight),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
          placeholder('Start writing in Markdown…'),
          EditorView.contentAttributes.of({ 'aria-label': label, 'aria-multiline': 'true' }),
          theme,
          EditorView.updateListener.of((u) => {
            if (u.docChanged) cb.current.onChange(u.state.doc.toString())
            if (u.selectionSet || u.docChanged) {
              const head = u.state.selection.main.head
              const line = u.state.doc.lineAt(head)
              cb.current.onCursor(line.number, head - line.from + 1)
            }
          }),
        ],
      }),
    })
    view.current = v
    return () => v.destroy()
    // The editor owns its document after mount; we only read the initial value once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useImperativeHandle(ref, () => ({
    format: (action) => view.current && applyFormat(view.current, action),
    focus: () => view.current?.focus(),
  }))

  return <div ref={host} className="cm-host" />
})
