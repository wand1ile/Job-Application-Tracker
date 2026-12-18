import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS, filterApplications, filtersToParams, parseFilters } from './filters'
import { makeApplication } from './test-utils'

const apps = [
  makeApplication({ company_name: 'Nestlé', job_title: 'Data Analyst', status: 'applied', source: 'linkedin', date_applied: '2026-12-01' }),
  makeApplication({ company_name: 'absa', job_title: 'Software Engineer', status: 'interviewing', source: 'referral', employment_arrangement: 'remote', date_applied: '2026-12-05' }),
  makeApplication({ company_name: 'Discovery', job_title: 'Actuarial Analyst', status: 'rejected', source: 'indeed', date_applied: '2026-11-20' }),
  makeApplication({ company_name: 'Capitec', job_title: 'Graduate Programme', status: 'offer', source: 'company_website', date_applied: '2026-12-03' }),
]

describe('filterApplications', () => {
  it('searches company and title, ignoring case and accents', () => {
    expect(filterApplications(apps, { ...DEFAULT_FILTERS, query: 'nestle' }).map((a) => a.company_name)).toEqual(['Nestlé'])
    expect(filterApplications(apps, { ...DEFAULT_FILTERS, query: 'ANALYST' })).toHaveLength(2)
  })

  it('filters by status, including the active shortcut', () => {
    expect(filterApplications(apps, { ...DEFAULT_FILTERS, status: 'offer' }).map((a) => a.company_name)).toEqual(['Capitec'])
    expect(filterApplications(apps, { ...DEFAULT_FILTERS, status: 'active' })).toHaveLength(2)
  })

  it('combines arrangement and source filters', () => {
    expect(filterApplications(apps, { ...DEFAULT_FILTERS, arrangement: 'remote', source: 'referral' })).toHaveLength(1)
    expect(filterApplications(apps, { ...DEFAULT_FILTERS, arrangement: 'remote', source: 'indeed' })).toHaveLength(0)
  })

  it('sorts by date and alphabetically regardless of case', () => {
    expect(filterApplications(apps, DEFAULT_FILTERS).map((a) => a.date_applied)).toEqual([
      '2026-12-05',
      '2026-12-03',
      '2026-12-01',
      '2026-11-20',
    ])
    expect(filterApplications(apps, { ...DEFAULT_FILTERS, sort: 'date_asc' })[0].date_applied).toBe('2026-11-20')
    expect(filterApplications(apps, { ...DEFAULT_FILTERS, sort: 'company_asc' }).map((a) => a.company_name)).toEqual([
      'absa',
      'Capitec',
      'Discovery',
      'Nestlé',
    ])
  })

  it('does not change the original list', () => {
    const copy = [...apps]
    filterApplications(apps, { ...DEFAULT_FILTERS, sort: 'company_desc' })
    expect(apps).toEqual(copy)
  })
})

describe('address bar filters', () => {
  it('round trips through the address bar and ignores unknown values', () => {
    const filters = { ...DEFAULT_FILTERS, query: 'bank', status: 'active' as const, sort: 'company_asc' as const }
    expect(parseFilters(filtersToParams(filters))).toEqual(filters)
    expect(parseFilters(new URLSearchParams('status=ghosted&sort=random'))).toEqual(DEFAULT_FILTERS)
  })

  it('keeps unrelated address parameters', () => {
    const params = filtersToParams(DEFAULT_FILTERS, new URLSearchParams('view=cards'))
    expect(params.toString()).toBe('view=cards')
  })
})
