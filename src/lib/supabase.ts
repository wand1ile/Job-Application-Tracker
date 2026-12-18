import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { readSupabaseConfig } from './config'
import type { Database } from './database.types'

export const supabaseConfig = readSupabaseConfig(import.meta.env)

/**
 * The single Supabase client for the whole app, or null when the
 * environment variables have not been set yet.
 */
export const supabase: SupabaseClient<Database> | null = supabaseConfig.ok
  ? createClient<Database>(supabaseConfig.url, supabaseConfig.key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

/** Use inside code that only runs after the setup check has passed. */
export function getSupabase(): SupabaseClient<Database> {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add your project keys to the .env file.')
  }
  return supabase
}
