import {
  APPLICATION_SOURCES,
  APPLICATION_STATUSES,
  EMPLOYMENT_ARRANGEMENTS,
  type Application,
  type ApplicationSource,
  type ApplicationStatus,
  type EmploymentArrangement,
  type StatusChange,
} from '../types/application'
import { addDays, parseISODate, startOfWeek, toISODate, todayISO } from './dates'

/*
 * HOW THE NUMBERS ARE CALCULATED
 *
 * Every rate uses all recorded applications as the denominator, so the
 * figures always answer "out of everything I applied for, how many...".
 *
 * Reached interview: the application is Interviewing or Offer now, or it
 *   was Interviewing or Offer at some point before ending as Rejected or
 *   Withdrawn. Taken from the status history, so it is never lost when an
 *   application later closes.
 * Offer received: the application is Offer now, or it had an offer before
 *   ending as Rejected or Withdrawn (for example, you declined it).
 * Employer responded: reached interview, received an offer, or was
 *   rejected. Withdrawing before hearing back is not a response.
 * Active: Applied or Interviewing, meaning no final decision yet.
 *
 * If a status was set by mistake and moved back (for example Offer back
 * to Interviewing) the mistake is not counted, because an open application
 * only counts milestones it currently holds.
 */

export type Milestones = {
  reachedInterview: boolean
  reachedOffer: boolean
  responded: boolean
}

const CLOSED_STATUSES: ReadonlySet<ApplicationStatus> = new Set(['rejected', 'withdrawn'])
export const ACTIVE_STATUSES: ReadonlySet<ApplicationStatus> = new Set(['applied', 'interviewing'])

export function milestonesFor(status: ApplicationStatus, everHeld: ReadonlySet<ApplicationStatus>): Milestones {
  const closed = CLOSED_STATUSES.has(status)
  const reachedOffer = status === 'offer' || (closed && everHeld.has('offer'))
  const reachedInterview =
    status === 'interviewing' ||
    status === 'offer' ||
    (closed && (everHeld.has('interviewing') || everHeld.has('offer')))
  const responded = reachedInterview || reachedOffer || status === 'rejected'
  return { reachedInterview, reachedOffer, responded }
}

/** Groups history rows into the set of statuses each application has ever held. */
export function statusesByApplication(history: readonly StatusChange[]): Map<string, Set<ApplicationStatus>> {
  const map = new Map<string, Set<ApplicationStatus>>()
  for (const change of history) {
    let set = map.get(change.application_id)
    if (!set) {
      set = new Set()
      map.set(change.application_id, set)
    }
    set.add(change.to_status)
    if (change.from_status) set.add(change.from_status)
  }
  return map
}

export function computeMilestones(
  applications: readonly Application[],
  history: readonly StatusChange[],
): Map<string, Milestones> {
  const held = statusesByApplication(history)
  const result = new Map<string, Milestones>()
  for (const app of applications) {
    result.set(app.id, milestonesFor(app.status, held.get(app.id) ?? new Set([app.status])))
  }
  return result
}

export const ratio = (part: number, whole: number) => (whole > 0 ? part / whole : 0)

export type StatusCounts = Record<ApplicationStatus, number>

export function countByStatus(applications: readonly Application[]): StatusCounts {
  const counts = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0])) as StatusCounts
  for (const app of applications) counts[app.status] += 1
  return counts
}

export type SummaryStats = {
  total: number
  /** Applied or Interviewing. */
  active: number
  /** Still at Applied, no response yet. */
  awaitingResponse: number
  /** Interviewing right now. */
  interviewing: number
  /** Ever received an offer. */
  offersReceived: number
  rejected: number
  withdrawn: number
  /** Offer, Rejected or Withdrawn now. */
  closed: number
  reachedInterview: number
  responded: number
  thisMonth: number
  /** All rates are fractions between 0 and 1. */
  successRate: number
  interviewRate: number
  rejectionRate: number
  responseRate: number
  counts: StatusCounts
}

export function computeSummary(
  applications: readonly Application[],
  history: readonly StatusChange[],
  now: Date = new Date(),
): SummaryStats {
  const counts = countByStatus(applications)
  const milestones = computeMilestones(applications, history)
  const monthPrefix = todayISO(now).slice(0, 7)

  let reachedInterview = 0
  let offersReceived = 0
  let responded = 0
  let thisMonth = 0
  for (const app of applications) {
    const m = milestones.get(app.id)
    if (m?.reachedInterview) reachedInterview += 1
    if (m?.reachedOffer) offersReceived += 1
    if (m?.responded) responded += 1
    if (app.date_applied.startsWith(monthPrefix)) thisMonth += 1
  }

  const total = applications.length
  return {
    total,
    active: counts.applied + counts.interviewing,
    awaitingResponse: counts.applied,
    interviewing: counts.interviewing,
    offersReceived,
    rejected: counts.rejected,
    withdrawn: counts.withdrawn,
    closed: counts.offer + counts.rejected + counts.withdrawn,
    reachedInterview,
    responded,
    thisMonth,
    successRate: ratio(offersReceived, total),
    interviewRate: ratio(reachedInterview, total),
    rejectionRate: ratio(counts.rejected, total),
    responseRate: ratio(responded, total),
    counts,
  }
}

/* ----------------------------------------------------------------------- */
/* Activity over time                                                       */
/* ----------------------------------------------------------------------- */

export type ActivityPeriod = 'week' | 'month' | 'year'

export type ActivityPoint = {
  key: string
  /** Short axis label. */
  label: string
  /** Full label for tooltips and screen readers. */
  fullLabel: string
  count: number
}

const monthShort = new Intl.DateTimeFormat(undefined, { month: 'short' })
const monthLong = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' })
const dayMonth = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' })
const dayMonthYear = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

function bucketKey(date: Date, period: ActivityPeriod): string {
  if (period === 'week') return toISODate(startOfWeek(date))
  if (period === 'month') return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
  return String(date.getFullYear())
}

/**
 * Applications submitted per week, month or year, with empty periods filled
 * in so the chart never skips. Weeks start on Monday.
 */
export function activitySeries(
  applications: readonly Application[],
  period: ActivityPeriod,
  now: Date = new Date(),
  span = 12,
): ActivityPoint[] {
  const tally = new Map<string, number>()
  let earliestYear = now.getFullYear()
  for (const app of applications) {
    const date = parseISODate(app.date_applied)
    if (!date) continue
    const key = bucketKey(date, period)
    tally.set(key, (tally.get(key) ?? 0) + 1)
    earliestYear = Math.min(earliestYear, date.getFullYear())
  }

  const points: ActivityPoint[] = []
  if (period === 'week') {
    const thisWeek = startOfWeek(now)
    for (let i = span - 1; i >= 0; i -= 1) {
      const start = addDays(thisWeek, -7 * i)
      const end = addDays(start, 6)
      const key = toISODate(start)
      points.push({
        key,
        label: dayMonth.format(start),
        fullLabel: `Week of ${dayMonthYear.format(start)} to ${dayMonthYear.format(end)}`,
        count: tally.get(key) ?? 0,
      })
    }
  } else if (period === 'month') {
    for (let i = span - 1; i >= 0; i -= 1) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = bucketKey(start, 'month')
      points.push({
        key,
        label: monthShort.format(start),
        fullLabel: monthLong.format(start),
        count: tally.get(key) ?? 0,
      })
    }
  } else {
    const firstYear = Math.max(earliestYear, now.getFullYear() - 9)
    for (let year = Math.min(firstYear, now.getFullYear() - 2); year <= now.getFullYear(); year += 1) {
      const key = String(year)
      points.push({ key, label: key, fullLabel: key, count: tally.get(key) ?? 0 })
    }
  }
  return points
}

/* ----------------------------------------------------------------------- */
/* Breakdowns                                                               */
/* ----------------------------------------------------------------------- */

export type SourceBreakdown = {
  source: ApplicationSource
  count: number
  share: number
  interviews: number
  interviewRate: number
}

export function sourceBreakdown(
  applications: readonly Application[],
  history: readonly StatusChange[],
): SourceBreakdown[] {
  const milestones = computeMilestones(applications, history)
  const rows = APPLICATION_SOURCES.map((source) => {
    const group = applications.filter((a) => a.source === source)
    const interviews = group.filter((a) => milestones.get(a.id)?.reachedInterview).length
    return {
      source,
      count: group.length,
      share: ratio(group.length, applications.length),
      interviews,
      interviewRate: ratio(interviews, group.length),
    }
  })
  return rows.filter((r) => r.count > 0).sort((a, b) => b.count - a.count)
}

export function arrangementBreakdown(
  applications: readonly Application[],
): { arrangement: EmploymentArrangement; count: number; share: number }[] {
  return EMPLOYMENT_ARRANGEMENTS.map((arrangement) => {
    const count = applications.filter((a) => a.employment_arrangement === arrangement).length
    return { arrangement, count, share: ratio(count, applications.length) }
  })
}

export type OutcomeKey = 'offer' | 'rejected' | 'awaiting' | 'withdrawn'

/** Where every application stands today. The four groups always add up to the total. */
export function outcomeBreakdown(applications: readonly Application[]): { key: OutcomeKey; count: number }[] {
  const c = countByStatus(applications)
  return [
    { key: 'offer', count: c.offer },
    { key: 'rejected', count: c.rejected },
    { key: 'awaiting', count: c.applied + c.interviewing },
    { key: 'withdrawn', count: c.withdrawn },
  ]
}

/* ----------------------------------------------------------------------- */
/* Dashboard lists                                                          */
/* ----------------------------------------------------------------------- */

export function byDateAppliedDesc(a: Application, b: Application): number {
  return b.date_applied.localeCompare(a.date_applied) || b.created_at.localeCompare(a.created_at)
}

export function recentApplications(applications: readonly Application[], limit = 5): Application[] {
  return [...applications].sort(byDateAppliedDesc).slice(0, limit)
}

export function recentlyUpdated(applications: readonly Application[], limit = 5): Application[] {
  return [...applications].sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, limit)
}

export function upcomingInterviews(
  applications: readonly Application[],
  now: Date = new Date(),
  limit = 5,
): Application[] {
  const cutoff = now.getTime() - 60 * 60 * 1000 // keep an interview visible for an hour after it starts
  return applications
    .filter((a) => a.interview_at && !CLOSED_STATUSES.has(a.status) && new Date(a.interview_at).getTime() >= cutoff)
    .sort((a, b) => (a.interview_at ?? '').localeCompare(b.interview_at ?? ''))
    .slice(0, limit)
}

export function followUpsDue(
  applications: readonly Application[],
  now: Date = new Date(),
  withinDays = 7,
  limit = 5,
): Application[] {
  const horizon = toISODate(addDays(now, withinDays))
  return applications
    .filter((a) => a.follow_up_date && ACTIVE_STATUSES.has(a.status) && a.follow_up_date <= horizon)
    .sort((a, b) => (a.follow_up_date ?? '').localeCompare(b.follow_up_date ?? ''))
    .slice(0, limit)
}

/** Formats a fraction as a whole percentage, showing "<1%" for tiny values. */
export function formatPercent(value: number): string {
  if (value > 0 && value < 0.005) return '<1%'
  return `${Math.round(value * 100)}%`
}
