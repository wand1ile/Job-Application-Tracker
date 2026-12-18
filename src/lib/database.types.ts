import type { Application, ApplicationInput, Profile, StatusChange } from '../types/application'

/**
 * Type description of the Supabase database, matching supabase/schema.sql.
 * It lets every query in the app be checked by TypeScript.
 */
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: { id: string; full_name?: string | null }
        Update: { full_name?: string | null }
        Relationships: []
      }
      applications: {
        Row: Application
        Insert: ApplicationInput
        Update: Partial<ApplicationInput>
        Relationships: []
      }
      application_status_history: {
        Row: StatusChange
        Insert: never
        Update: never
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
