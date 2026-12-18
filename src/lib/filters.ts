import {
  APPLICATION_SOURCES,
  APPLICATION_STATUSES,
  EMPLOYMENT_ARRANGEMENTS,
  type Application,
  type ApplicationSource,
  type ApplicationStatus,
  type EmploymentArrangement,
} from '../types/application'
import { ACTIVE_STATUSES, byDateAppliedDesc } from './stats'

export const SORT_OPTIONS = {
  date_desc: 'Newest first',
  date_asc: 'Oldest first',
  company_asc: 'Company A to Z',
  company_desc: 'Company Z to A',
  updated_desc: 'Recently updated',
} as const
export type SortOption = keyof typeof SORT_OPTIONS

/** "active" is a shortcut for Applied plus Interviewing. */
export type StatusFilter = ApplicationStatus | 'active' | 'all'

export type ApplicationFilters = {
  query: string
  status: StatusFilter
  arrangement: EmploymentArrangement | 'all'
  source: ApplicationSource | 'all'
  sort: SortOption
}

export const DEFAULT_FILTERS: ApplicationFilters = {
  query: '',
  status: 'all',
  arrangement: 'all',
  source: 'all',
  sort: 'date_desc',
}

function oneOf<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return value !== null && (allowed as readonly string[]).includes(value) ? (value as T) : fallback
}

/** Reads filters from the address bar so they survive refreshes and the back button. */
export function parseFilters(params: URLSearchParams): ApplicationFilters {
  return {
    query: params.get('q') ?? '',
    status: oneOf<StatusFilter>(params.get('status'), ['all', 'active', ...APPLICATION_STATUSES], 'all'),
    arrangement: oneOf(params.get('arrangement'), ['all', ...EMPLOYMENT_ARRANGEMENTS] as const, 'all'),
    source: oneOf(params.get('source'), ['all', ...APPLICATION_SOURCES] as const, 'all'),
    sort: oneOf(params.get('sort'), Object.keys(SORT_OPTIONS) as SortOption[], 'date_desc'),
  }
}

/** Writes only non default values, keeping the address short. */
export function filtersToParams(filters: ApplicationFilters, base?: URLSearchParams): URLSearchParams {
  const params = new URLSearchParams(base)
  const set = (key: string, value: string, fallback: string) => {
    if (value && value !== fallback) params.set(key, value)
    else params.delete(key)
  }
  set('q', filters.query, '')
  set('status', filters.status, 'all')
  set('arrangement', filters.arrangement, 'all')
  set('source', filters.source, 'all')
  set('sort', filters.sort, 'date_desc')
  return params
}

export function activeFilterCount(filters: ApplicationFilters): number {
  return [filters.status !== 'all', filters.arrangement !== 'all', filters.source !== 'all'].filter(Boolean).length
}

/** Lower case and accent free, so "nestle" finds "Nestlé". */
export function normalizeForSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase()
    .trim()
}

const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true })

export function filterApplications(applications: readonly Application[], filters: ApplicationFilters): Application[] {
  const query = normalizeForSearch(filters.query)

  const result = applications.filter((app) => {
    if (filters.status === 'active' ? !ACTIVE_STATUSES.has(app.status) : filters.status !== 'all' && app.status !== filters.status) {
      return false
    }
    if (filters.arrangement !== 'all' && app.employment_arrangement !== filters.arrangement) return false
    if (filters.source !== 'all' && app.source !== filters.source) return false
    if (query) {
      const haystack = normalizeForSearch(`${app.company_name} ${app.job_title}`)
      if (!haystack.includes(query)) return false
    }
    return true
  })

  switch (filters.sort) {
    case 'date_asc':
      return result.sort((a, b) => byDateAppliedDesc(b, a))
    case 'company_asc':
      return result.sort((a, b) => collator.compare(a.company_name, b.company_name) || byDateAppliedDesc(a, b))
    case 'company_desc':
      return result.sort((a, b) => collator.compare(b.company_name, a.company_name) || byDateAppliedDesc(a, b))
    case 'updated_desc':
      return result.sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    default:
      return result.sort(byDateAppliedDesc)
  }
}
