import { renderToStaticMarkup } from 'react-dom/server'
import Markdown from 'react-markdown'
import { describe, expect, it } from 'vitest'
import { markdownOptions } from './pipeline'
import { sanitizeHtml } from './sanitize'

const render = (md: string) => renderToStaticMarkup(<Markdown {...markdownOptions}>{md}</Markdown>)

describe('Markdown sanitizing (XSS)', () => {
  it('DOMPurify strips scripts, event handlers and javascript: URLs', () => {
    const dirty =
      '<script>alert(1)</script><img src="a.png" onerror="alert(2)"><a href="javascript:alert(3)">x</a>'
    const clean = sanitizeHtml(dirty)
    expect(clean).not.toMatch(/<script|onerror|javascript:/i)
    expect(clean).toContain('<img src="a.png">')
  })

  it('the preview keeps Markdown and safe HTML, but never renders runnable code', () => {
    const html = render(
      [
        '# Title',
        '',
        '- [x] done',
        '',
        '<details><summary>More</summary>Hidden</details>',
        '',
        '<b onmouseover="alert(1)">hover</b> <script>alert(2)</script>',
        '',
        '[bad](javascript:alert(3))',
      ].join('\n'),
    )
    expect(html).toContain('<h1>Title</h1>')
    expect(html).toContain('type="checkbox"')
    expect(html).toContain('<details><summary>More</summary>Hidden</details>')
    expect(html).toContain('<b>hover</b>')
    expect(html).not.toMatch(/<script|onmouseover|javascript:/i)
  })
})
