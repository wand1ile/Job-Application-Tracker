/**
 * Turns Supabase, network and validation errors into short, plain messages.
 */
export function friendlyError(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return 'You appear to be offline. Check your connection and try again.'
  }

  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error && 'message' in error && typeof error.message === 'string'
        ? error.message
        : ''
  const lower = message.toLowerCase()

  if (!lower) return fallback
  if (lower.includes('invalid login credentials')) return 'That email and password do not match.'
  if (lower.includes('email not confirmed')) return 'Please confirm your email first. Check your inbox for the link.'
  if (lower.includes('user already registered')) return 'An account with this email already exists. Try signing in.'
  if (lower.includes('rate limit') || lower.includes('too many')) return 'Too many attempts. Please wait a minute and try again.'
  if (lower.includes('should be different')) return 'Choose a password you have not used before.'
  if (lower.includes('password should') || lower.includes('weak password')) return message
  if (lower.includes('jwt') || lower.includes('session') || lower.includes('refresh token')) {
    return 'Your session has expired. Please sign in again.'
  }
  if (lower.includes('row-level security') || lower.includes('permission denied')) {
    return 'You do not have permission to do that.'
  }
  if (lower.includes('violates check constraint')) return 'Some details are not in a valid format. Please review the form.'
  if (lower.includes('relation') && lower.includes('does not exist')) {
    return 'The database is not set up yet. Run supabase/schema.sql in the Supabase SQL Editor.'
  }
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Could not reach the server. Check your connection and try again.'
  }
  return message.length < 160 ? message : fallback
}
