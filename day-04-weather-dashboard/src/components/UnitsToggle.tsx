import Link from 'next/link'
import type { Units } from '@/lib/city'

/** Plain links (no JS): the unit is part of the URL, so a shared link keeps °C or °F. */
export function UnitsToggle({ units, hrefFor }: { units: Units; hrefFor: (u: Units) => string }) {
  return (
    <nav className="seg" aria-label="Units">
      {(['metric', 'imperial'] as const).map((u) => (
        <Link
          key={u}
          href={hrefFor(u)}
          aria-current={units === u ? 'true' : undefined}
          aria-label={u === 'metric' ? 'Celsius' : 'Fahrenheit'}
          className={`grid h-10 min-w-11 place-items-center rounded-[10px] px-3 text-sm font-medium no-underline ${
            units === u
              ? 'bg-surface-2 text-fg shadow-[inset_0_0_0_1px_var(--border-2)]'
              : 'text-muted'
          }`}
          scroll={false}
          replace
        >
          {u === 'metric' ? '°C' : '°F'}
        </Link>
      ))}
    </nav>
  )
}
