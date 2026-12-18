import { Info } from 'lucide-react'
import { formatPercent, type SummaryStats } from '../../lib/stats'
import { Card, CardHeader } from '../ui/Card'

type Rate = { label: string; value: number; detail: string; color: string }

/** The four conversion rates, each with the counts behind it. */
export function RatesCard({ stats }: { stats: SummaryStats }) {
  const rates: Rate[] = [
    {
      label: 'Response rate',
      value: stats.responseRate,
      detail: `${stats.responded} of ${stats.total} heard back`,
      color: 'bg-accent',
    },
    {
      label: 'Interview conversion',
      value: stats.interviewRate,
      detail: `${stats.reachedInterview} of ${stats.total} reached interview`,
      color: 'bg-violet-500',
    },
    {
      label: 'Success rate',
      value: stats.successRate,
      detail: `${stats.offersReceived} of ${stats.total} led to an offer`,
      color: 'bg-emerald-500',
    },
    {
      label: 'Rejection rate',
      value: stats.rejectionRate,
      detail: `${stats.rejected} of ${stats.total} rejected`,
      color: 'bg-rose-500',
    },
  ]

  return (
    <Card className="p-5 sm:p-6">
      <CardHeader
        title="Conversion"
        description={`${stats.awaitingResponse} still awaiting a response · ${stats.closed} with a final outcome`}
      />
      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
        {rates.map((rate) => (
          <div key={rate.label}>
            <dt className="text-[13px] text-ink-2">{rate.label}</dt>
            <dd className="mt-1">
              <span className="text-2xl font-semibold tracking-tight text-ink tabular-nums">{formatPercent(rate.value)}</span>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-3"
                role="img"
                aria-label={`${rate.label}: ${formatPercent(rate.value)}`}
              >
                <div
                  className={`h-full rounded-full ${rate.color} transition-[width] duration-700`}
                  style={{ width: `${Math.round(rate.value * 100)}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-ink-3">{rate.detail}</p>
            </dd>
          </div>
        ))}
      </dl>
      <details className="group mt-5 rounded-xl bg-surface-2 px-4 py-3 text-sm text-ink-2">
        <summary className="flex cursor-pointer list-none items-center gap-2 font-medium text-ink marker:hidden">
          <Info className="size-4 text-ink-3" aria-hidden />
          How these are calculated
        </summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          <li>Every rate is out of all the applications you have recorded.</li>
          <li>Response: the employer invited you to interview, made an offer, or rejected you.</li>
          <li>Interview conversion counts applications that reached interviews, even if they later closed.</li>
          <li>Success counts offers received, including offers you went on to decline.</li>
          <li>Withdrawing before hearing back does not count as a response.</li>
        </ul>
      </details>
    </Card>
  )
}
