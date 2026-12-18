import { ChartPie, Plus } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { ColumnChart } from '../components/charts/ColumnChart'
import { DonutChart } from '../components/charts/DonutChart'
import { useChartTheme } from '../components/charts/chartTheme'
import { DataGate } from '../components/DataGate'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { EmptyState, Skeleton } from '../components/ui/Feedback'
import { ProgressRing } from '../components/ui/ProgressRing'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { useApplications, useEditor } from '../hooks/useContexts'
import { useSummary } from '../hooks/useSummary'
import { ARRANGEMENT_LABELS, SOURCE_LABELS, STATUS_META } from '../lib/constants'
import {
  activitySeries,
  arrangementBreakdown,
  formatPercent,
  outcomeBreakdown,
  ratio,
  sourceBreakdown,
  type ActivityPeriod,
  type OutcomeKey,
} from '../lib/stats'
import { APPLICATION_STATUSES } from '../types/application'

const PERIOD_OPTIONS = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
] as const

const PERIOD_DESCRIPTIONS: Record<ActivityPeriod, string> = {
  week: 'Applications submitted each week, last 12 weeks',
  month: 'Applications submitted each month, last 12 months',
  year: 'Applications submitted each year',
}

function Section({ title, description, action, children, className }: { title: string; description?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <Card className={`p-5 sm:p-6 ${className ?? ''}`}>
      <CardHeader title={title} description={description} action={action} />
      <div className="mt-5">{children}</div>
    </Card>
  )
}

function ConversionCard({
  title,
  value,
  part,
  whole,
  partLabel,
  color,
  footnote,
}: {
  title: string
  value: number
  part: number
  whole: number
  partLabel: string
  color: string
  footnote: string
}) {
  return (
    <Section title={title}>
      <div className="flex items-center gap-6">
        <ProgressRing value={value} color={color} label={`${title}: ${formatPercent(value)}`}>
          <span className="text-2xl font-semibold tracking-tight tabular-nums">{formatPercent(value)}</span>
        </ProgressRing>
        <div className="min-w-0">
          <p className="text-[15px] text-ink">
            <strong className="font-semibold tabular-nums">{part}</strong> of <span className="tabular-nums">{whole}</span> applications {partLabel}
          </p>
          <p className="mt-2 text-sm text-ink-3">{footnote}</p>
        </div>
      </div>
    </Section>
  )
}

function Analytics() {
  const { applications, history } = useApplications()
  const { openCreate } = useEditor()
  const stats = useSummary()
  const theme = useChartTheme()
  const [period, setPeriod] = useState<ActivityPeriod>('month')

  const activity = useMemo(() => activitySeries(applications, period), [applications, period])
  const sources = useMemo(() => sourceBreakdown(applications, history), [applications, history])
  const arrangements = useMemo(() => arrangementBreakdown(applications), [applications])
  const outcomes = useMemo(() => outcomeBreakdown(applications), [applications])

  if (stats.total === 0) {
    return (
      <Card>
        <EmptyState
          icon={<ChartPie />}
          title="No data to analyse yet"
          description="Charts appear here as soon as you record your first application."
          action={
            <Button onClick={openCreate} icon={<Plus className="size-4" aria-hidden />}>
              Add an application
            </Button>
          }
        />
      </Card>
    )
  }

  const outcomeMeta: Record<OutcomeKey, { label: string; color: string }> = {
    offer: { label: 'Offers', color: theme.status('offer') },
    rejected: { label: 'Rejections', color: theme.status('rejected') },
    awaiting: { label: 'Awaiting', color: theme.status('applied') },
    withdrawn: { label: 'Withdrawn', color: theme.status('withdrawn') },
  }
  const topSource = sources[0]

  return (
    <div className="animate-fade-up space-y-4 sm:space-y-5">
      {stats.total < 5 && (
        <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-ink">
          You have {stats.total} {stats.total === 1 ? 'application' : 'applications'} so far. Percentages become more
          meaningful as you add more.
        </p>
      )}

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        <Section title="Status distribution" description="Where every application stands today">
          <DonutChart
            centerLabel="applications"
            summary="Applications by current status"
            data={APPLICATION_STATUSES.map((s) => ({
              key: s,
              label: STATUS_META[s].label,
              value: stats.counts[s],
              color: theme.status(s),
            }))}
          />
        </Section>
        <Section title="Recruitment outcomes" description="Final decisions compared with applications still open">
          <ColumnChart
            height={220}
            summary="Offers, rejections, applications awaiting a decision, and withdrawals"
            data={outcomes.map((o) => ({ key: o.key, label: outcomeMeta[o.key].label, value: o.count, color: outcomeMeta[o.key].color }))}
          />
        </Section>
      </div>

      <Section
        title="Application activity"
        description={PERIOD_DESCRIPTIONS[period]}
        action={<SegmentedControl label="Group activity by" size="sm" value={period} onChange={setPeriod} options={PERIOD_OPTIONS} />}
      >
        <ColumnChart
          height={260}
          summary={PERIOD_DESCRIPTIONS[period]}
          data={activity.map((p) => ({ key: p.key, label: p.label, fullLabel: p.fullLabel, value: p.count }))}
        />
      </Section>

      <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
        <ConversionCard
          title="Interview conversion"
          value={stats.interviewRate}
          part={stats.reachedInterview}
          whole={stats.total}
          partLabel="reached the interview stage"
          color={theme.status('interviewing')}
          footnote="Includes interviews that later ended in an offer, a rejection or a withdrawal."
        />
        <ConversionCard
          title="Offer conversion"
          value={stats.successRate}
          part={stats.offersReceived}
          whole={stats.total}
          partLabel="resulted in an offer"
          color={theme.status('offer')}
          footnote={
            stats.reachedInterview > 0
              ? `${formatPercent(ratio(stats.offersReceived, stats.reachedInterview))} of interviews turned into offers.`
              : 'Offers you decline still count as received.'
          }
        />
      </div>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        <Section
          title="Application sources"
          description={topSource ? `${SOURCE_LABELS[topSource.source]} brings in the most applications` : undefined}
        >
          <ul className="space-y-4">
            {sources.map((row) => (
              <li key={row.source}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-medium text-ink">{SOURCE_LABELS[row.source]}</span>
                  <span className="text-ink-2 tabular-nums">
                    {row.count} <span className="text-ink-3">· {formatPercent(row.share)}</span>
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-3" aria-hidden>
                  <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${row.share * 100}%`, background: theme.primary }} />
                </div>
                <p className="mt-1 text-xs text-ink-3">
                  {row.interviews} reached interview ({formatPercent(row.interviewRate)})
                </p>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Employment arrangement" description="Remote, hybrid and on site roles you applied for">
          <DonutChart
            size={180}
            centerLabel="applications"
            summary="Applications by employment arrangement"
            data={arrangements.map((a, i) => ({
              key: a.arrangement,
              label: ARRANGEMENT_LABELS[a.arrangement],
              value: a.count,
              color: theme.series[i],
            }))}
          />
        </Section>
      </div>
    </div>
  )
}

export default function AnalyticsPage() {
  return (
    <>
      <PageHeader title="Analytics" description="Patterns in your job search, calculated from your live data." />
      <DataGate
        skeleton={
          <div className="grid gap-4 lg:grid-cols-2" aria-busy="true" aria-label="Loading analytics">
            <Skeleton className="h-72 rounded-card" />
            <Skeleton className="h-72 rounded-card" />
            <Skeleton className="h-80 rounded-card lg:col-span-2" />
          </div>
        }
      >
        <Analytics />
      </DataGate>
    </>
  )
}
