import { Icon, type IconName } from './Icon'

export function Tile({
  icon,
  title,
  value,
  unit,
  note,
  meter,
  children,
  className = '',
}: {
  icon: IconName
  title: string
  value?: string
  unit?: string
  note?: string
  /** 0–1, draws a small progress bar. */
  meter?: number
  children?: React.ReactNode
  className?: string
}) {
  return (
    <section className={`card flex flex-col gap-3 p-5 ${className}`} aria-label={title}>
      <div className="flex items-center gap-3">
        <span className="iconbox size-10!">
          <Icon name={icon} size={18} />
        </span>
        <h3 className="label">{title}</h3>
      </div>
      {value !== undefined && (
        <p className="flex items-baseline gap-2">
          <span className="display text-[44px]">{value}</span>
          {unit && <span className="text-muted font-mono text-sm">{unit}</span>}
        </p>
      )}
      {meter !== undefined && (
        <div className="bg-surface-2 h-1.5 rounded-full" aria-hidden="true">
          <div
            className="bg-acc h-full rounded-full"
            style={{ width: `${Math.round(Math.min(1, Math.max(0, meter)) * 100)}%` }}
          />
        </div>
      )}
      {children}
      {note && <p className="text-muted text-sm">{note}</p>}
    </section>
  )
}
