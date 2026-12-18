import { describe, expect, it } from 'vitest'
import {
  activitySeries,
  computeSummary,
  followUpsDue,
  formatPercent,
  milestonesFor,
  outcomeBreakdown,
  sourceBreakdown,
  upcomingInterviews,
} from './stats'
import { historyFor, makeApplication } from './test-utils'

const NOW = new Date(2026, 11, 18, 12, 0) // 18 December 2026, local time

describe('milestonesFor', () => {
  it('counts an interview that later ended in rejection', () => {
    const m = milestonesFor('rejected', new Set(['applied', 'interviewing', 'rejected']))
    expect(m).toEqual({ reachedInterview: true, reachedOffer: false, responded: true })
  })

  it('counts a declined offer as received', () => {
    const m = milestonesFor('withdrawn', new Set(['applied', 'interviewing', 'offer', 'withdrawn']))
    expect(m.reachedOffer).toBe(true)
    expect(m.reachedInterview).toBe(true)
  })

  it('does not count withdrawing before any response as a response', () => {
    expect(milestonesFor('withdrawn', new Set(['applied', 'withdrawn'])).responded).toBe(false)
  })

  it('ignores a status set by mistake and then moved back', () => {
    const m = milestonesFor('interviewing', new Set(['applied', 'offer', 'interviewing']))
    expect(m.reachedOffer).toBe(false)
    expect(milestonesFor('applied', new Set(['applied', 'interviewing'])).reachedInterview).toBe(false)
  })

  it('treats an offer without a recorded interview as having passed the interview stage', () => {
    expect(milestonesFor('offer', new Set(['applied', 'offer'])).reachedInterview).toBe(true)
  })
})

describe('computeSummary', () => {
  const a1 = makeApplication({ status: 'applied', date_applied: '2026-12-10' })
  const a2 = makeApplication({ status: 'interviewing', date_applied: '2026-12-02' })
  const a3 = makeApplication({ status: 'offer', date_applied: '2026-11-20' })
  const a4 = makeApplication({ status: 'rejected', date_applied: '2026-11-01' })
  const a5 = makeApplication({ status: 'rejected', date_applied: '2026-10-15' })
  const a6 = makeApplication({ status: 'withdrawn', date_applied: '2026-10-01' })
  const a7 = makeApplication({ status: 'withdrawn', date_applied: '2025-12-05' })
  const a8 = makeApplication({ status: 'applied', date_applied: '2026-12-18' })

  const apps = [a1, a2, a3, a4, a5, a6, a7, a8]
  const history = [
    ...historyFor(a1, ['applied']),
    ...historyFor(a2, ['applied', 'interviewing']),
    ...historyFor(a3, ['applied', 'interviewing', 'offer']),
    ...historyFor(a4, ['applied', 'interviewing', 'rejected']), // interviewed, then rejected
    ...historyFor(a5, ['applied', 'rejected']),
    ...historyFor(a6, ['applied', 'interviewing', 'offer', 'withdrawn']), // declined offer
    ...historyFor(a7, ['applied', 'withdrawn']),
    ...historyFor(a8, ['applied']),
  ]

  const s = computeSummary(apps, history, NOW)

  it('counts each group correctly', () => {
    expect(s.total).toBe(8)
    expect(s.active).toBe(3) // a1, a2, a8
    expect(s.awaitingResponse).toBe(2) // a1, a8
    expect(s.interviewing).toBe(1)
    expect(s.offersReceived).toBe(2) // a3 now, a6 declined
    expect(s.rejected).toBe(2)
    expect(s.withdrawn).toBe(2)
    expect(s.closed).toBe(5)
  })

  it('uses status history for interview and response counts', () => {
    expect(s.reachedInterview).toBe(4) // a2, a3, a4, a6
    expect(s.responded).toBe(5) // a2, a3, a4, a5, a6
  })

  it('calculates every rate out of all applications', () => {
    expect(s.successRate).toBeCloseTo(2 / 8)
    expect(s.interviewRate).toBeCloseTo(4 / 8)
    expect(s.rejectionRate).toBeCloseTo(2 / 8)
    expect(s.responseRate).toBeCloseTo(5 / 8)
  })

  it('counts applications in the current calendar month only', () => {
    expect(s.thisMonth).toBe(3) // a1, a2, a8; not the December 2025 one
  })

  it('returns zero rates with no data instead of dividing by zero', () => {
    const empty = computeSummary([], [], NOW)
    expect(empty.total).toBe(0)
    expect(empty.successRate).toBe(0)
    expect(Number.isNaN(empty.responseRate)).toBe(false)
  })

  it('still works when history is missing for an application', () => {
    const lone = makeApplication({ status: 'interviewing' })
    expect(computeSummary([lone], [], NOW).reachedInterview).toBe(1)
  })

  it('outcome groups always add up to the total', () => {
    const sum = outcomeBreakdown(apps).reduce((n, o) => n + o.count, 0)
    expect(sum).toBe(apps.length)
  })
})

describe('activitySeries', () => {
  const apps = [
    makeApplication({ date_applied: '2026-12-14' }), // Monday
    makeApplication({ date_applied: '2026-12-18' }), // Friday, same week
    makeApplication({ date_applied: '2026-12-13' }), // Sunday, previous week
    makeApplication({ date_applied: '2026-01-31' }),
    makeApplication({ date_applied: '2024-06-01' }),
  ]

  it('groups by Monday based weeks and fills empty weeks', () => {
    const weeks = activitySeries(apps, 'week', NOW)
    expect(weeks).toHaveLength(12)
    expect(weeks.at(-1)).toMatchObject({ key: '2026-12-14', count: 2 })
    expect(weeks.at(-2)).toMatchObject({ key: '2026-12-07', count: 1 })
    expect(weeks.at(-3)?.count).toBe(0)
  })

  it('groups by month across the last 12 months', () => {
    const months = activitySeries(apps, 'month', NOW)
    expect(months).toHaveLength(12)
    expect(months[0].key).toBe('2026-01')
    expect(months[0].count).toBe(1)
    expect(months.at(-1)).toMatchObject({ key: '2026-12', count: 3 })
  })

  it('groups by year from the earliest application', () => {
    const years = activitySeries(apps, 'year', NOW)
    expect(years.map((y) => [y.key, y.count])).toEqual([
      ['2024', 1],
      ['2025', 0],
      ['2026', 4],
    ])
  })
})

describe('breakdowns and lists', () => {
  it('ranks sources and calculates interview rate per source', () => {
    const a = makeApplication({ source: 'referral', status: 'interviewing' })
    const b = makeApplication({ source: 'referral', status: 'applied' })
    const c = makeApplication({ source: 'indeed', status: 'applied' })
    const rows = sourceBreakdown([a, b, c], [])
    expect(rows[0]).toMatchObject({ source: 'referral', count: 2, interviews: 1, interviewRate: 0.5 })
    expect(rows.map((r) => r.source)).toEqual(['referral', 'indeed'])
  })

  it('lists upcoming interviews in date order and skips closed applications', () => {
    const later = makeApplication({ status: 'interviewing', interview_at: '2026-12-22T09:00:00Z' })
    const sooner = makeApplication({ status: 'interviewing', interview_at: '2026-12-19T09:00:00Z' })
    const past = makeApplication({ status: 'interviewing', interview_at: '2026-12-01T09:00:00Z' })
    const closed = makeApplication({ status: 'rejected', interview_at: '2026-12-20T09:00:00Z' })
    expect(upcomingInterviews([later, sooner, past, closed], NOW).map((a) => a.id)).toEqual([sooner.id, later.id])
  })

  it('lists follow ups due within a week for active applications', () => {
    const due = makeApplication({ follow_up_date: '2026-12-20' })
    const overdue = makeApplication({ follow_up_date: '2026-12-10' })
    const far = makeApplication({ follow_up_date: '2027-02-01' })
    const done = makeApplication({ status: 'offer', follow_up_date: '2026-12-19' })
    expect(followUpsDue([due, overdue, far, done], NOW).map((a) => a.id)).toEqual([overdue.id, due.id])
  })

  it('formats percentages', () => {
    expect(formatPercent(0)).toBe('0%')
    expect(formatPercent(0.004)).toBe('<1%')
    expect(formatPercent(0.375)).toBe('38%')
    expect(formatPercent(1)).toBe('100%')
  })
})
