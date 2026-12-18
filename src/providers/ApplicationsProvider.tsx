import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ApplicationsContext, type ApplicationsContextValue, type LoadState } from '../context/contexts'
import { friendlyError } from '../lib/errors'
import { getSupabase } from '../lib/supabase'
import * as api from '../services/applications'
import type { Application, ApplicationInput, ApplicationStatus, StatusChange } from '../types/application'

const REALTIME_DEBOUNCE_MS = 400

/**
 * Loads the signed in user's applications and status history once, keeps
 * them in memory for every page, and keeps them in sync across devices:
 *   1. Supabase Realtime pushes changes made on another device instantly.
 *   2. The data is refreshed whenever the app comes back to the foreground
 *      or the connection returns, in case a realtime message was missed.
 */
export function ApplicationsProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [applications, setApplications] = useState<Application[]>([])
  const [history, setHistory] = useState<StatusChange[]>([])
  const [state, setState] = useState<LoadState>('loading')
  const [error, setError] = useState<string | null>(null)
  const [syncing, setSyncing] = useState(false)
  const latestRequest = useRef(0)

  const load = useCallback(
    async (mode: 'initial' | 'background') => {
      const requestId = ++latestRequest.current
      if (mode === 'background') setSyncing(true)
      try {
        const [apps, changes] = await Promise.all([api.fetchApplications(userId), api.fetchStatusHistory(userId)])
        if (requestId !== latestRequest.current) return // a newer refresh has started
        setApplications(apps)
        setHistory(changes)
        setError(null)
        setState('ready')
      } catch (err) {
        if (requestId !== latestRequest.current) return
        setError(friendlyError(err, 'Could not load your applications.'))
        // Keep showing data we already have if a background refresh fails.
        setState((current) => (current === 'ready' ? 'ready' : 'error'))
      } finally {
        if (requestId === latestRequest.current) setSyncing(false)
      }
    },
    [userId],
  )

  useEffect(() => {
    // Loading from Supabase is synchronising with an external system, which is what effects are for.
    // oxlint-disable-next-line react/set-state-in-effect
    void load('initial')
  }, [load])

  // Live updates from other devices.
  useEffect(() => {
    const supabase = getSupabase()
    let timer: ReturnType<typeof setTimeout> | undefined
    const scheduleRefresh = () => {
      clearTimeout(timer)
      timer = setTimeout(() => void load('background'), REALTIME_DEBOUNCE_MS)
    }

    const channel = supabase
      .channel(`applications:${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'applications', filter: `user_id=eq.${userId}` },
        scheduleRefresh,
      )
      .subscribe()

    return () => {
      clearTimeout(timer)
      void supabase.removeChannel(channel)
    }
  }, [userId, load])

  // Refresh when returning to the app or coming back online.
  useEffect(() => {
    let lastRefresh = Date.now()
    const refreshIfStale = () => {
      if (document.visibilityState !== 'visible') return
      if (Date.now() - lastRefresh < 5000) return
      lastRefresh = Date.now()
      void load('background')
    }
    document.addEventListener('visibilitychange', refreshIfStale)
    window.addEventListener('online', refreshIfStale)
    window.addEventListener('focus', refreshIfStale)
    return () => {
      document.removeEventListener('visibilitychange', refreshIfStale)
      window.removeEventListener('online', refreshIfStale)
      window.removeEventListener('focus', refreshIfStale)
    }
  }, [load])

  const mergeHistory = useCallback(async (applicationId: string) => {
    try {
      const rows = await api.fetchHistoryForApplication(applicationId)
      setHistory((current) => [...current.filter((h) => h.application_id !== applicationId), ...rows])
    } catch {
      // The next background refresh will pick the history up.
    }
  }, [])

  const upsertLocal = useCallback((app: Application) => {
    setApplications((current) => {
      const index = current.findIndex((a) => a.id === app.id)
      if (index === -1) return [...current, app]
      const next = [...current]
      next[index] = app
      return next
    })
  }, [])

  const create = useCallback(
    async (input: ApplicationInput) => {
      const created = await api.createApplication(input)
      upsertLocal(created)
      void mergeHistory(created.id)
      return created
    },
    [upsertLocal, mergeHistory],
  )

  const update = useCallback(
    async (id: string, input: Partial<ApplicationInput>) => {
      const previous = applications.find((a) => a.id === id)
      const updated = await api.updateApplication(id, input)
      upsertLocal(updated)
      if (previous && previous.status !== updated.status) void mergeHistory(id)
      return updated
    },
    [applications, upsertLocal, mergeHistory],
  )

  const changeStatus = useCallback(
    async (id: string, status: ApplicationStatus) => {
      const previous = applications.find((a) => a.id === id)
      if (!previous || previous.status === status) return
      // Show the change straight away, then confirm with the server.
      upsertLocal({ ...previous, status, updated_at: new Date().toISOString() })
      try {
        const updated = await api.updateApplicationStatus(id, status)
        upsertLocal(updated)
        void mergeHistory(id)
      } catch (err) {
        upsertLocal(previous)
        throw err
      }
    },
    [applications, upsertLocal, mergeHistory],
  )

  const remove = useCallback(async (id: string) => {
    await api.deleteApplication(id)
    setApplications((current) => current.filter((a) => a.id !== id))
    setHistory((current) => current.filter((h) => h.application_id !== id))
  }, [])

  const refresh = useCallback(() => load('background'), [load])

  const value = useMemo<ApplicationsContextValue>(
    () => ({ applications, history, state, error, syncing, refresh, create, update, changeStatus, remove }),
    [applications, history, state, error, syncing, refresh, create, update, changeStatus, remove],
  )

  return <ApplicationsContext.Provider value={value}>{children}</ApplicationsContext.Provider>
}
