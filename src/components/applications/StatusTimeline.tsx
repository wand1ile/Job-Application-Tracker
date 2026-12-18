import { STATUS_META } from '../../lib/constants'
import { formatDateTime, formatRelativeDay } from '../../lib/dates'
import type { StatusChange } from '../../types/application'

/** Every status the application has had, oldest first, from the history table. */
export function StatusTimeline({ changes }: { changes: StatusChange[] }) {
  if (changes.length === 0) {
    return <p className="text-sm text-ink-3">No status changes recorded yet.</p>
  }

  return (
    <ol className="relative space-y-5">
      {changes.map((change, index) => {
        const meta = STATUS_META[change.to_status]
        const last = index === changes.length - 1
        return (
          <li key={change.id} className="relative flex gap-3.5">
            {!last && <span className="absolute top-5 bottom-[-1.25rem] left-[7px] w-px bg-line" aria-hidden />}
            <span className="relative mt-1 grid size-[15px] shrink-0 place-items-center rounded-full bg-surface ring-1 ring-line" aria-hidden>
              <span className={`size-[9px] rounded-full ${meta.dot}`} />
            </span>
            <div className="min-w-0">
              <p className="text-sm text-ink">
                {change.from_status === null ? (
                  <>
                    Added as <strong className="font-semibold">{meta.label}</strong>
                  </>
                ) : (
                  <>
                    Moved from {STATUS_META[change.from_status].label} to{' '}
                    <strong className="font-semibold">{meta.label}</strong>
                  </>
                )}
              </p>
              <p className="mt-0.5 text-xs text-ink-3">
                <time dateTime={change.changed_at}>{formatDateTime(change.changed_at)}</time> ·{' '}
                {formatRelativeDay(change.changed_at)}
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
