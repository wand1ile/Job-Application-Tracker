/**
 * Reads the Supabase settings from environment variables and checks them.
 * The app shows a setup screen instead of crashing when they are missing.
 */

export type SupabaseConfig =
  | { ok: true; url: string; key: string }
  | { ok: false; reason: 'missing' | 'invalid_url' | 'secret_key' }

function decodeJwtRole(key: string): string | null {
  const parts = key.split('.')
  if (parts.length !== 3) return null
  try {
    const json = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))
    const payload: unknown = JSON.parse(json)
    if (payload && typeof payload === 'object' && 'role' in payload && typeof payload.role === 'string') {
      return payload.role
    }
  } catch {
    return null
  }
  return null
}

/** True for keys that must never be shipped to a browser. */
export function isSecretKey(key: string): boolean {
  return key.startsWith('sb_secret_') || decodeJwtRole(key) === 'service_role'
}

type SupabaseEnv = {
  VITE_SUPABASE_URL?: string
  VITE_SUPABASE_PUBLISHABLE_KEY?: string
  VITE_SUPABASE_ANON_KEY?: string
}

export function readSupabaseConfig(env: SupabaseEnv): SupabaseConfig {
  const url = env.VITE_SUPABASE_URL?.trim()
  const key = (env.VITE_SUPABASE_PUBLISHABLE_KEY ?? env.VITE_SUPABASE_ANON_KEY)?.trim()

  if (!url || !key) return { ok: false, reason: 'missing' }

  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:' && parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
      return { ok: false, reason: 'invalid_url' }
    }
  } catch {
    return { ok: false, reason: 'invalid_url' }
  }

  if (isSecretKey(key)) return { ok: false, reason: 'secret_key' }

  return { ok: true, url: url.replace(/\/+$/, ''), key }
}
