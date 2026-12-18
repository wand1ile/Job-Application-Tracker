import { useContext, type Context } from 'react'
import {
  ApplicationsContext,
  AuthContext,
  EditorContext,
  ThemeContext,
  ToastContext,
} from '../context/contexts'

function useRequiredContext<T>(context: Context<T | null>, name: string): T {
  const value = useContext(context)
  if (value === null) throw new Error(`${name} must be used inside its provider.`)
  return value
}

export const useTheme = () => useRequiredContext(ThemeContext, 'useTheme')
export const useToast = () => useRequiredContext(ToastContext, 'useToast')
export const useAuth = () => useRequiredContext(AuthContext, 'useAuth')
export const useApplications = () => useRequiredContext(ApplicationsContext, 'useApplications')
export const useEditor = () => useRequiredContext(EditorContext, 'useEditor')
