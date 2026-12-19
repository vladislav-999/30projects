import { memo } from 'react'
import Markdown from 'react-markdown'
import { markdownOptions } from '../lib/pipeline'

/**
 * Rendered note. Raw HTML is parsed (rehype-raw) and then cleaned by DOMPurify
 * (see src/lib/sanitize.ts), so a <script> or onerror= inside a note can never run.
 */
export const Preview = memo(function Preview({ source }: { source: string }) {
  return (
    <article className="md">
      {source.trim() ? (
        <Markdown
          {...markdownOptions}
          components={{
            a: ({ node: _node, ...props }) => (
              <a {...props} target="_blank" rel="noopener noreferrer" />
            ),
            input: ({ node: _node, ...props }) =>
              props.type === 'checkbox' ? (
                <input
                  {...props}
                  className="cbox"
                  aria-label={props.checked ? 'Done' : 'Not done'}
                />
              ) : (
                <input {...props} />
              ),
          }}
        >
          {source}
        </Markdown>
      ) : (
        <p className="muted">Nothing to preview yet.</p>
      )}
    </article>
  )
})
