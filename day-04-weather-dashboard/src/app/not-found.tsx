import Link from 'next/link'

export default function NotFound() {
  return (
    <main id="main" className="relative z-[1] flex justify-center px-5 pt-16">
      <div className="card flex w-full max-w-[440px] flex-col items-center gap-3 p-10 text-center">
        <p className="display text-ink text-7xl">404</p>
        <h1 className="text-lg font-semibold">This page does not exist</h1>
        <p className="text-muted text-sm">Search for a city to see its forecast.</p>
        <Link href="/" className="btn btn-primary mt-2">
          Search cities
        </Link>
      </div>
    </main>
  )
}
