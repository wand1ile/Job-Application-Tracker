import { Link } from 'react-router-dom'
import { STATUS_META } from '../../lib/constants'
import { formatPercent, ratio, type StatusCounts } from '../../lib/stats'
import { APPLICATION_STATUSES } from '../../types/application'
import { Card, CardHeader } from '../ui/Card'

/** A single stacked bar showing where every application stands. */
export function StatusBreakdown({ counts, total }: { counts: StatusCounts; total: number }) {
  return (
    <Card className="flex flex-col p-5 sm:p-6">
      <CardHeader title="By status" description="Where every application stands today" />
      <div
        className="mt-5 flex h-3 gap-0.5 overflow-hidden rounded-full bg-surface-3"
        role="img"
        aria-label={APPLICATION_STATUSES.map((s) => `${STATUS_META[s].label} ${counts[s]}`).join(', ')}
      >
        {APPLICATION_STATUSES.filter((s) => counts[s] > 0).map((s) => (
          <div
            key={s}
            className={`${STATUS_META[s].dot} h-full transition-[width] duration-700`}
            style={{ width: `${ratio(counts[s], total) * 100}%` }}
          />
        ))}
      </div>
      <ul className="mt-5 space-y-1">
        {APPLICATION_STATUSES.map((s) => (
          <li key={s}>
            <Link
              to={`/applications?status=${s}`}
              className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition hover:bg-surface-2"
            >
              <span className={`size-2.5 rounded-full ${STATUS_META[s].dot}`} aria-hidden />
              <span className="flex-1 text-ink-2">{STATUS_META[s].label}</span>
              <span className="font-medium text-ink tabular-nums">{counts[s]}</span>
              <span className="w-10 text-right text-ink-3 tabular-nums">{formatPercent(ratio(counts[s], total))}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}
