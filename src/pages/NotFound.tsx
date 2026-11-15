import { Link } from 'react-router'

export function NotFound() {
  return (
    <main id="main" className="page">
      <div className="card state narrow">
        <p className="display code-404">404</p>
        <h1>This page does not exist</h1>
        <p className="muted">Your notes are on the main page.</p>
        <Link to="/" className="btn btn-primary">
          All notes
        </Link>
      </div>
    </main>
  )
}
