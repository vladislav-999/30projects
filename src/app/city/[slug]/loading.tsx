/** Shown instantly while the Server Component fetches the forecast. */
export default function Loading() {
  return (
    <main
      id="main"
      className="relative z-[1] flex justify-center px-5 pt-6 md:pt-10"
      aria-busy="true"
    >
      <span className="sr-only" role="status">
        Loading forecast…
      </span>
      <div className="flex w-full max-w-[1200px] flex-col gap-6" aria-hidden="true">
        <div className="flex items-center gap-4">
          <div className="skeleton size-12" />
          <div className="flex flex-col gap-2">
            <div className="skeleton h-12 w-64 md:h-16" />
            <div className="skeleton h-4 w-80 max-w-full" />
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-[5fr_7fr]">
          <div className="skeleton rounded-card! h-[330px]" />
          <div className="skeleton rounded-card! h-[330px]" />
        </div>
        <div className="skeleton rounded-card! h-[180px]" />
      </div>
    </main>
  )
}
