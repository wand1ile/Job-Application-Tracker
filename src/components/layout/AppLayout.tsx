import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useContexts'
import { ApplicationsProvider } from '../../providers/ApplicationsProvider'
import { EditorProvider } from '../../providers/EditorProvider'
import { Spinner } from '../ui/Feedback'
import { BottomNav } from './BottomNav'
import { Sidebar } from './Sidebar'

/** The signed in shell: data providers, navigation and the page area. */
export function AppLayout() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <ApplicationsProvider key={user.id} userId={user.id}>
      <EditorProvider>
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-accent px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Sidebar />
        <div className="lg:pl-64">
          <main
            id="main"
            tabIndex={-1}
            className="mx-auto w-full max-w-6xl px-4 pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-[calc(env(safe-area-inset-bottom)+7rem)] outline-none sm:px-6 lg:px-10 lg:pt-10 lg:pb-16"
          >
            <Suspense
              fallback={
                <div className="grid min-h-[50vh] place-items-center">
                  <Spinner />
                </div>
              }
            >
              <Outlet />
            </Suspense>
          </main>
        </div>
        <BottomNav />
      </EditorProvider>
    </ApplicationsProvider>
  )
}
