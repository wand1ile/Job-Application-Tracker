import type { ReactNode } from 'react'
import { useApplications } from '../hooks/useContexts'
import { ErrorState, Skeleton } from './ui/Feedback'

/** Shows a loading or error state until the applications have loaded once. */
export function DataGate({ children, skeleton }: { children: ReactNode; skeleton?: ReactNode }) {
  const { state, error, refresh } = useApplications()

  if (state === 'loading') {
    return (
      skeleton ?? (
        <div className="space-y-4" aria-busy="true" aria-label="Loading">
          <Skeleton className="h-28" />
          <Skeleton className="h-64" />
        </div>
      )
    )
  }
  if (state === 'error') return <ErrorState message={error ?? 'Could not load your applications.'} onRetry={refresh} />
  return <>{children}</>
}
