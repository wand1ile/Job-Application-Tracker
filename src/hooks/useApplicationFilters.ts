import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DEFAULT_FILTERS, filterApplications, filtersToParams, parseFilters, type ApplicationFilters } from '../lib/filters'
import type { Application } from '../types/application'

/**
 * Search, filter and sort state.
 *
 * The filters live in React state so typing is always instant, and are
 * mirrored into the address bar so a filtered view survives a refresh,
 * works with the back button and can be bookmarked. The address is updated
 * with replaceState, which adds no history entries and never lags behind
 * fast typing.
 */
export function useApplicationFilters(applications: Application[]) {
  const [params] = useSearchParams()
  const [filters, setFilters] = useState<ApplicationFilters>(() => parseFilters(params))

  useEffect(() => {
    const url = new URL(window.location.href)
    const search = filtersToParams(filters, url.searchParams).toString()
    if (search !== url.search.replace(/^\?/, '')) {
      window.history.replaceState(window.history.state, '', `${url.pathname}${search ? `?${search}` : ''}${url.hash}`)
    }
  }, [filters])

  const update = useCallback((patch: Partial<ApplicationFilters>) => {
    setFilters((current) => ({ ...current, ...patch }))
  }, [])

  const reset = useCallback(() => setFilters(DEFAULT_FILTERS), [])

  const results = useMemo(() => filterApplications(applications, filters), [applications, filters])

  return { filters, update, reset, results }
}
