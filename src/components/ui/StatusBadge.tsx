import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { STATUS_META } from '../../lib/constants'
import { cn } from '../../lib/cn'
import { APPLICATION_STATUSES, type ApplicationStatus } from '../../types/application'

export function StatusBadge({ status, className }: { status: ApplicationStatus; className?: string }) {
  const meta = STATUS_META[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
        meta.badge,
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', meta.dot)} aria-hidden />
      {meta.label}
    </span>
  )
}

type StatusSelectProps = {
  status: ApplicationStatus
  onChange: (status: ApplicationStatus) => Promise<void> | void
  /** Used for the accessible name, for example the company. */
  context: string
  className?: string
}

/**
 * Changes status in one tap. A native select looks like the badge but opens
 * the phone's own picker, and works fully with the keyboard.
 */
export function StatusSelect({ status, onChange, context, className }: StatusSelectProps) {
  const [busy, setBusy] = useState(false)
  const meta = STATUS_META[status]

  return (
    <div className={cn('relative inline-flex', className)}>
      <select
        value={status}
        disabled={busy}
        aria-label={`Status for ${context}`}
        onClick={(event) => event.stopPropagation()}
        onChange={async (event) => {
          setBusy(true)
          try {
            await onChange(event.target.value as ApplicationStatus)
          } finally {
            setBusy(false)
          }
        }}
        className={cn(
          'relative cursor-pointer appearance-none rounded-full py-1 pr-7 pl-6 text-xs font-medium ring-1 ring-inset transition',
          'hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-60 dark:hover:brightness-110',
          meta.badge,
        )}
      >
        {APPLICATION_STATUSES.map((s) => (
          <option key={s} value={s}>
            {STATUS_META[s].label}
          </option>
        ))}
      </select>
      <span className={cn('pointer-events-none absolute top-1/2 left-2.5 size-1.5 -translate-y-1/2 rounded-full', meta.dot)} aria-hidden />
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 opacity-60" aria-hidden />
    </div>
  )
}
