/** Shown while the editor chunk (CodeMirror + Markdown) downloads, and while a note loads. */
export function EditorSkeleton() {
  return (
    <main id="main" className="page" aria-busy="true">
      <div className="editor-wrap">
        <span className="sr-only" role="status">
          Loading editor…
        </span>
        <div className="skeleton" style={{ height: 48, width: '50%' }} />
        <div className="skeleton" style={{ height: 520 }} />
      </div>
    </main>
  )
}
