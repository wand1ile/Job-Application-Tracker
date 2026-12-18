export const APPLICATION_STATUSES = ['applied', 'interviewing', 'offer', 'rejected', 'withdrawn'] as const
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]

export const EMPLOYMENT_ARRANGEMENTS = ['on_site', 'remote', 'hybrid'] as const
export type EmploymentArrangement = (typeof EMPLOYMENT_ARRANGEMENTS)[number]

export const APPLICATION_SOURCES = [
  'linkedin',
  'company_website',
  'referral',
  'recruiter',
  'indeed',
  'glassdoor',
  'other',
] as const
export type ApplicationSource = (typeof APPLICATION_SOURCES)[number]

/** A job application exactly as stored in Supabase. */
export type Application = {
  id: string
  user_id: string
  company_name: string
  job_title: string
  employment_arrangement: EmploymentArrangement
  job_posting_url: string | null
  city: string | null
  province_state: string | null
  country: string | null
  contact_name: string | null
  contact_email: string | null
  contact_linkedin_url: string | null
  source: ApplicationSource
  status: ApplicationStatus
  /** Calendar date, YYYY-MM-DD. */
  date_applied: string
  /** Full timestamp with time zone, ISO 8601. */
  interview_at: string | null
  /** Calendar date, YYYY-MM-DD. */
  follow_up_date: string | null
  compensation: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

/** Fields a user can write. Ownership and timestamps are set by the database. */
export type ApplicationInput = Omit<Application, 'id' | 'user_id' | 'created_at' | 'updated_at'>

export type StatusChange = {
  id: string
  application_id: string
  user_id: string
  from_status: ApplicationStatus | null
  to_status: ApplicationStatus
  changed_at: string
}

export type Profile = {
  id: string
  full_name: string | null
  created_at: string
  updated_at: string
}
