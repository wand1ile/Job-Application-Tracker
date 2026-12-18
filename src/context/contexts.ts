import type { Session, User } from '@supabase/supabase-js'
import { createContext } from 'react'
import type { Application, ApplicationInput, ApplicationStatus, StatusChange } from '../types/application'

/* Theme ------------------------------------------------------------------- */

export type ThemePreference = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

export type ThemeContextValue = {
  preference: ThemePreference
  resolved: ResolvedTheme
  setPreference: (preference: ThemePreference) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

/* Toasts ------------------------------------------------------------------ */

export type ToastTone = 'success' | 'error' | 'info'

export type ToastContextValue = {
  success: (title: string, description?: string) => void
  error: (title: string, description?: string) => void
  info: (title: string, description?: string) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)

/* Authentication ---------------------------------------------------------- */

export type AuthContextValue = {
  session: Session | null
  user: User | null
  /** True until the stored session has been checked on start up. */
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  /** Resolves with whether the user must confirm their email before signing in. */
  signUp: (email: string, password: string, fullName: string) => Promise<{ needsConfirmation: boolean }>
  signOut: () => Promise<void>
  sendPasswordReset: (email: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

/* Applications data ------------------------------------------------------- */

export type LoadState = 'loading' | 'ready' | 'error'

export type ApplicationsContextValue = {
  applications: Application[]
  history: StatusChange[]
  state: LoadState
  error: string | null
  /** True while a background refresh is running (data is still shown). */
  syncing: boolean
  refresh: () => Promise<void>
  create: (input: ApplicationInput) => Promise<Application>
  update: (id: string, input: Partial<ApplicationInput>) => Promise<Application>
  changeStatus: (id: string, status: ApplicationStatus) => Promise<void>
  remove: (id: string) => Promise<void>
}

export const ApplicationsContext = createContext<ApplicationsContextValue | null>(null)

/* Editor: opens the add, edit and delete dialogs from anywhere ------------ */

export type EditorContextValue = {
  openCreate: () => void
  openEdit: (application: Application) => void
  confirmDelete: (application: Application, onDeleted?: () => void) => void
}

export const EditorContext = createContext<EditorContextValue | null>(null)
