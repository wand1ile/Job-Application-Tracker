import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useContexts'
import { FullScreenLoader } from '../ui/Feedback'

type FromState = { from?: { pathname: string; search: string } } | null

/** Only signed in users get past this point. Others go to sign in, then come back. */
export function ProtectedRoute() {
  const { session, loading } = useAuth()
  const location = useLocation()

  if (loading) return <FullScreenLoader />
  if (!session) return <Navigate to="/login" replace state={{ from: { pathname: location.pathname, search: location.search } }} />
  return <Outlet />
}

/** Sign in and sign up pages: signed in users are sent on to the app. */
export function PublicOnlyRoute() {
  const { session, loading } = useAuth()
  const location = useLocation()

  if (loading) return <FullScreenLoader />
  if (session) {
    const from = (location.state as FromState)?.from
    return <Navigate to={from ? `${from.pathname}${from.search}` : '/'} replace />
  }
  return <Outlet />
}
