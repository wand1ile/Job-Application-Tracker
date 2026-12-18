import type { PostgrestError } from '@supabase/supabase-js'
import { getSupabase } from '../lib/supabase'
import type { Application, ApplicationInput, ApplicationStatus, StatusChange } from '../types/application'

/**
 * All database access for applications lives here, so components never
 * talk to Supabase directly. Every query filters by the signed in user as
 * well as relying on Row Level Security, which also lets Postgres use the
 * user_id indexes.
 */

const PAGE_SIZE = 1000 // Supabase returns at most 1000 rows per request by default

type PageResult<T> = { data: T[] | null; error: PostgrestError | null }

async function fetchAllPages<T>(fetchPage: (from: number, to: number) => PromiseLike<PageResult<T>>): Promise<T[]> {
  const rows: T[] = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await fetchPage(from, from + PAGE_SIZE - 1)
    if (error) throw error
    rows.push(...(data ?? []))
    if (!data || data.length < PAGE_SIZE) return rows
  }
}

export function fetchApplications(userId: string): Promise<Application[]> {
  const supabase = getSupabase()
  return fetchAllPages((from, to) =>
    supabase
      .from('applications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
      .range(from, to),
  )
}

const HISTORY_COLUMNS = 'id, application_id, user_id, from_status, to_status, changed_at'

export function fetchStatusHistory(userId: string): Promise<StatusChange[]> {
  const supabase = getSupabase()
  return fetchAllPages((from, to) =>
    supabase
      .from('application_status_history')
      .select(HISTORY_COLUMNS)
      .eq('user_id', userId)
      .order('changed_at', { ascending: true })
      .order('id', { ascending: true })
      .range(from, to),
  )
}

export async function fetchHistoryForApplication(applicationId: string): Promise<StatusChange[]> {
  const { data, error } = await getSupabase()
    .from('application_status_history')
    .select(HISTORY_COLUMNS)
    .eq('application_id', applicationId)
    .order('changed_at', { ascending: true })
    .order('id', { ascending: true })
  if (error) throw error
  return data
}

export async function createApplication(input: ApplicationInput): Promise<Application> {
  const { data, error } = await getSupabase().from('applications').insert(input).select().single()
  if (error) throw error
  return data
}

export async function updateApplication(id: string, patch: Partial<ApplicationInput>): Promise<Application> {
  const { data, error } = await getSupabase().from('applications').update(patch).eq('id', id).select().single()
  if (error) throw error
  return data
}

export function updateApplicationStatus(id: string, status: ApplicationStatus): Promise<Application> {
  return updateApplication(id, { status })
}

export async function deleteApplication(id: string): Promise<void> {
  const { data, error } = await getSupabase().from('applications').delete().eq('id', id).select('id')
  if (error) throw error
  if (!data.length) throw new Error('This application no longer exists. It may have been deleted on another device.')
}
