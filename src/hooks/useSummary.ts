import { useMemo } from 'react'
import { computeSummary } from '../lib/stats'
import { useApplications } from './useContexts'

/** Dashboard and analytics figures, recalculated only when the data changes. */
export function useSummary() {
  const { applications, history } = useApplications()
  return useMemo(() => computeSummary(applications, history), [applications, history])
}
