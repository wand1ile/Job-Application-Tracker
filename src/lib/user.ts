/** The best short name to show for a user: their full name, or the start of their email. */
export function displayName(fullName: unknown, email: string | undefined): string {
  return typeof fullName === 'string' && fullName.trim() ? fullName.trim() : (email?.split('@')[0] ?? 'You')
}
