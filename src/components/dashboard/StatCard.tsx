import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { cardClasses } from '../ui/styles'

type StatCardProps = {
  label: string
  value: number | string
  icon: ReactNode
  hint?: string
  /** Tailwind classes for the icon tile. */
  tone?: string
  /** Optional link, for example to the filtered applications list. */
  to?: string
}

export function StatCard({ label, value, icon, hint, tone = 'bg-surface-2 text-ink-2', to }: StatCardProps) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] leading-snug font-medium text-ink-2">{label}</p>
        <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg [&_svg]:size-4', tone)} aria-hidden>
          {icon}
        </span>
      </div>
      <div className="mt-auto pt-3">
        <p className="text-[32px] leading-none font-semibold tracking-tight text-ink tabular-nums">{value}</p>
        {hint && <p className="mt-2 truncate text-xs text-ink-3">{hint}</p>}
      </div>
    </>
  )

  const classes = cn(cardClasses, 'flex min-h-32 flex-col p-4 sm:p-5')
  return to ? (
    <Link to={to} className={cn(classes, 'transition hover:-translate-y-0.5 hover:shadow-overlay/40 active:translate-y-0')}>
      {body}
    </Link>
  ) : (
    <div className={classes}>{body}</div>
  )
}
