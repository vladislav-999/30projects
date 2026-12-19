import DOMPurify from 'dompurify'
import type { Root } from 'hast'
import { fromHtml } from 'hast-util-from-html'
import { toHtml } from 'hast-util-to-html'

/**
 * XSS protection for the preview. Raw HTML in a note is allowed (rehype-raw), so the
 * whole rendered HTML is passed through DOMPurify before React sees it: <script>,
 * event handlers like onerror=, and javascript: URLs are removed.
 */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'iframe', 'object', 'embed'],
    FORBID_ATTR: ['style'],
  })
}

/** rehype plugin: serialise the tree → DOMPurify → parse the clean HTML back. */
export function rehypeDomPurify() {
  return (tree: Root) => {
    const clean = fromHtml(sanitizeHtml(toHtml(tree)), { fragment: true })
    tree.children = clean.children
  }
}
