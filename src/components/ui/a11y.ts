import type { ReactNode } from 'react'

/** Accessibility attributes that connect an input to its Field hint or error. */
export function describedBy(id: string, error?: string, hint?: ReactNode) {
  return {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  } as const
}
