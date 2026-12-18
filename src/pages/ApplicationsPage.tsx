import { Plus, Rows3, SearchX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { ApplicationToolbar, type ViewMode } from '../components/applications/ApplicationToolbar'
import { ApplicationCardGrid, ApplicationTable } from '../components/applications/ApplicationViews'
import { DataGate } from '../components/DataGate'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState, Skeleton } from '../components/ui/Feedback'
import { useApplicationFilters } from '../hooks/useApplicationFilters'
import { useApplications, useEditor } from '../hooks/useContexts'
import { useMediaQuery } from '../hooks/useMediaQuery'

const VIEW_KEY = 'job-tracker-view'

function readView(): ViewMode {
  try {
    return localStorage.getItem(VIEW_KEY) === 'cards' ? 'cards' : 'table'
  } catch {
    return 'table'
  }
}

function ApplicationsList() {
  const { applications } = useApplications()
  const { openCreate } = useEditor()
  const { filters, update, reset, results } = useApplicationFilters(applications)
  const [view, setView] = useState<ViewMode>(readView)
  const wide = useMediaQuery('(min-width: 768px)')

  const changeView = (next: ViewMode) => {
    setView(next)
    try {
      localStorage.setItem(VIEW_KEY, next)
    } catch {
      // Storage can be unavailable in private browsing; the choice still applies now.
    }
  }

  if (applications.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={<Rows3 />}
          title="No applications yet"
          description="Every job you apply for will appear here, ready to search, filter and update."
          action={
            <Button onClick={openCreate} icon={<Plus className="size-4" aria-hidden />}>
              Add your first application
            </Button>
          }
        />
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <ApplicationToolbar filters={filters} onChange={update} onReset={reset} view={view} onViewChange={changeView} />

      <p className="text-sm text-ink-3" aria-live="polite">
        {results.length === applications.length
          ? `${applications.length} ${applications.length === 1 ? 'application' : 'applications'}`
          : `Showing ${results.length} of ${applications.length}`}
      </p>

      {results.length === 0 ? (
        <Card>
          <EmptyState
            icon={<SearchX />}
            title="No matches"
            description="Try a different search or clear the filters."
            action={
              <Button variant="secondary" onClick={reset}>
                Clear search and filters
              </Button>
            }
          />
        </Card>
      ) : wide && view === 'table' ? (
        <ApplicationTable applications={results} />
      ) : (
        <ApplicationCardGrid applications={results} forceList={!wide} />
      )}
    </div>
  )
}

export default function ApplicationsPage() {
  const { openCreate } = useEditor()
  const [params, setParams] = useSearchParams()
  const location = useLocation()

  // Supports the "New application" shortcut on the installed app icon.
  useEffect(() => {
    if (params.get('new') === '1') {
      openCreate()
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          next.delete('new')
          return next
        },
        { replace: true },
      )
    }
  }, [params, setParams, openCreate])

  return (
    <>
      <PageHeader
        title="Applications"
        description="Search, filter and update every role you have applied for."
        actions={
          <div className="hidden sm:block">
            <Button onClick={openCreate} icon={<Plus className="size-4" aria-hidden />}>
              New application
            </Button>
          </div>
        }
      />
      <DataGate
        skeleton={
          <div className="space-y-3" aria-busy="true" aria-label="Loading applications">
            <Skeleton className="h-11" />
            <Skeleton className="h-9 w-2/3" />
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-20 rounded-card" />
            ))}
          </div>
        }
      >
        {/* A fresh list on each navigation, so links like "Offers" on the dashboard apply their filter. */}
        <ApplicationsList key={location.key} />
      </DataGate>
    </>
  )
}
