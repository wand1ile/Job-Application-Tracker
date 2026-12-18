import {
  BellRing,
  BriefcaseBusiness,
  CalendarClock,
  CalendarPlus,
  CircleX,
  Clock,
  Handshake,
  Hourglass,
  MessagesSquare,
  Plus,
  Rows3,
} from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ColumnChart } from '../components/charts/ColumnChart'
import { useChartTheme } from '../components/charts/chartTheme'
import { ApplicationListCard } from '../components/dashboard/ApplicationListCard'
import { RatesCard } from '../components/dashboard/RatesCard'
import { StatCard } from '../components/dashboard/StatCard'
import { StatusBreakdown } from '../components/dashboard/StatusBreakdown'
import { DataGate } from '../components/DataGate'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { Skeleton } from '../components/ui/Feedback'
import { StatusBadge } from '../components/ui/StatusBadge'
import { useApplications, useAuth, useEditor } from '../hooks/useContexts'
import { useSummary } from '../hooks/useSummary'
import { formatDateTime, formatRelativeDay, formatShortDate } from '../lib/dates'
import { activitySeries, followUpsDue, recentApplications, recentlyUpdated, upcomingInterviews } from '../lib/stats'
import { displayName } from '../lib/user'

function greeting(now = new Date()) {
  const hour = now.getHours()
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

function DashboardSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-card" />
        ))}
      </div>
      <Skeleton className="h-48 rounded-card" />
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-72 rounded-card lg:col-span-2" />
        <Skeleton className="h-72 rounded-card" />
      </div>
    </div>
  )
}

function WelcomeCard() {
  const { openCreate } = useEditor()
  return (
    <Card className="flex flex-col items-center px-6 py-14 text-center sm:py-20">
      <span className="grid size-16 place-items-center rounded-2xl bg-accent-soft text-accent" aria-hidden>
        <BriefcaseBusiness className="size-8" />
      </span>
      <h2 className="mt-6 text-2xl font-semibold tracking-tight">Start tracking your search</h2>
      <p className="mt-2 max-w-md text-[15px] text-ink-2">
        Add the jobs you apply for and this dashboard fills in with your progress, interviews and success rates. Everything
        syncs to every device you sign in on.
      </p>
      <Button className="mt-8" size="lg" onClick={openCreate} icon={<Plus className="size-5" aria-hidden />}>
        Add your first application
      </Button>
    </Card>
  )
}

function Dashboard() {
  const { applications } = useApplications()
  const stats = useSummary()
  const theme = useChartTheme()

  const lists = useMemo(
    () => ({
      recent: recentApplications(applications),
      updated: recentlyUpdated(applications),
      interviews: upcomingInterviews(applications),
      followUps: followUpsDue(applications),
    }),
    [applications],
  )

  const activity = useMemo(
    () => activitySeries(applications, 'week').map((p) => ({ ...p, value: p.count })),
    [applications],
  )

  if (stats.total === 0) return <WelcomeCard />

  return (
    <div className="animate-fade-up space-y-4 sm:space-y-5">
      <section aria-label="Key numbers" className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total applications" value={stats.total} icon={<Rows3 />} hint="All time" to="/applications" />
        <StatCard
          label="Active"
          value={stats.active}
          icon={<Hourglass />}
          tone="bg-blue-500/10 text-blue-600 dark:text-blue-400"
          hint="Awaiting a decision"
          to="/applications?status=active"
        />
        <StatCard
          label="Interviews"
          value={stats.interviewing}
          icon={<MessagesSquare />}
          tone="bg-violet-500/10 text-violet-600 dark:text-violet-400"
          hint="In progress now"
          to="/applications?status=interviewing"
        />
        <StatCard
          label="Offers received"
          value={stats.offersReceived}
          icon={<Handshake />}
          tone="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          hint="Ever received"
          to="/applications?status=offer"
        />
        <StatCard
          label="Rejections"
          value={stats.rejected}
          icon={<CircleX />}
          tone="bg-rose-500/10 text-rose-600 dark:text-rose-400"
          hint="Not successful"
          to="/applications?status=rejected"
        />
        <StatCard label="This month" value={stats.thisMonth} icon={<CalendarPlus />} hint="Submitted this month" />
      </section>

      <RatesCard stats={stats} />

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
        <Card className="p-5 sm:p-6 lg:col-span-2">
          <CardHeader
            title="Activity"
            description="Applications submitted per week"
            action={
              <Link to="/analytics" className="text-sm font-medium text-accent hover:underline">
                More insights
              </Link>
            }
          />
          <div className="mt-4">
            <ColumnChart
              data={activity.map((p) => ({ ...p, color: theme.primary }))}
              height={220}
              summary="Applications submitted in each of the last 12 weeks"
            />
          </div>
        </Card>
        <StatusBreakdown counts={stats.counts} total={stats.total} />
      </div>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
        <ApplicationListCard
          title="Upcoming interviews"
          icon={<CalendarClock className="size-4" />}
          items={lists.interviews}
          emptyText="No interviews scheduled. Add a date to an application to see it here."
          meta={(a) => (
            <>
              <span className="block font-medium text-ink">{formatRelativeDay(a.interview_at)}</span>
              <span>{formatDateTime(a.interview_at)}</span>
            </>
          )}
        >
          {lists.followUps.length > 0 && (
            <div className="mt-4 border-t border-line pt-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                <BellRing className="size-4 text-amber-500" aria-hidden />
                Follow ups due
              </p>
              <ul className="mt-2 space-y-1">
                {lists.followUps.map((a) => (
                  <li key={a.id}>
                    <Link
                      to={`/applications/${a.id}`}
                      className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm transition hover:bg-surface-2"
                    >
                      <span className="truncate text-ink-2">{a.company_name}</span>
                      <span className="shrink-0 text-xs text-ink-3">{formatRelativeDay(a.follow_up_date)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </ApplicationListCard>
        <ApplicationListCard
          title="Recent applications"
          icon={<Clock className="size-4" />}
          items={lists.recent}
          emptyText="Nothing yet."
          meta={(a) => formatShortDate(a.date_applied)}
          action={
            <Link to="/applications" className="text-sm font-medium text-accent hover:underline">
              View all
            </Link>
          }
        />
        <ApplicationListCard
          title="Recently updated"
          icon={<Rows3 className="size-4" />}
          items={lists.updated}
          emptyText="Nothing yet."
          meta={(a) => <StatusBadge status={a.status} />}
        />
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const name = displayName(user?.user_metadata.full_name, user?.email).split(' ')[0]

  return (
    <>
      <PageHeader title="Dashboard" description={`${greeting()}, ${name}. Here is where your search stands.`} />
      <DataGate skeleton={<DashboardSkeleton />}>
        <Dashboard />
      </DataGate>
    </>
  )
}
