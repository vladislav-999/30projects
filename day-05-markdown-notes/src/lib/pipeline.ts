// Heavy: react-markdown plugins + DOMPurify. Imported only by the (lazy) editor/preview.
import type { Options } from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import remarkGfm from 'remark-gfm'
import { rehypeDomPurify } from './sanitize'

/** Shared react-markdown setup: GFM (tables, task lists), raw HTML, then DOMPurify. */
export const markdownOptions: Pick<Options, 'remarkPlugins' | 'rehypePlugins'> = {
  remarkPlugins: [remarkGfm],
  rehypePlugins: [rehypeRaw, rehypeDomPurify],
}
