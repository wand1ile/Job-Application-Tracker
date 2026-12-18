import type {
  Application,
  ApplicationInput,
  ApplicationSource,
  ApplicationStatus,
  EmploymentArrangement,
} from '../types/application'
import { fromDateTimeLocalValue, parseISODate, toDateTimeLocalValue } from './dates'

/** What the form holds while the user is typing. Everything is a string. */
export type ApplicationFormValues = {
  company_name: string
  job_title: string
  employment_arrangement: EmploymentArrangement | ''
  job_posting_url: string
  city: string
  province_state: string
  country: string
  contact_name: string
  contact_email: string
  contact_linkedin_url: string
  source: ApplicationSource | ''
  status: ApplicationStatus
  date_applied: string
  interview_at: string
  follow_up_date: string
  compensation: string
  notes: string
}

export type FormField = keyof ApplicationFormValues
export type FormErrors = Partial<Record<FormField, string>>

/** Kept in line with the limits in supabase/schema.sql. */
export const LIMITS = {
  company_name: 200,
  job_title: 200,
  city: 120,
  province_state: 120,
  country: 120,
  contact_name: 120,
  contact_email: 254,
  url: 2048,
  compensation: 120,
  notes: 5000,
} as const

export function emptyFormValues(today: string): ApplicationFormValues {
  return {
    company_name: '',
    job_title: '',
    employment_arrangement: '',
    job_posting_url: '',
    city: '',
    province_state: '',
    country: '',
    contact_name: '',
    contact_email: '',
    contact_linkedin_url: '',
    source: '',
    status: 'applied',
    date_applied: today,
    interview_at: '',
    follow_up_date: '',
    compensation: '',
    notes: '',
  }
}

export function valuesFromApplication(app: Application): ApplicationFormValues {
  return {
    company_name: app.company_name,
    job_title: app.job_title,
    employment_arrangement: app.employment_arrangement,
    job_posting_url: app.job_posting_url ?? '',
    city: app.city ?? '',
    province_state: app.province_state ?? '',
    country: app.country ?? '',
    contact_name: app.contact_name ?? '',
    contact_email: app.contact_email ?? '',
    contact_linkedin_url: app.contact_linkedin_url ?? '',
    source: app.source,
    status: app.status,
    date_applied: app.date_applied,
    interview_at: toDateTimeLocalValue(app.interview_at),
    follow_up_date: app.follow_up_date ?? '',
    compensation: app.compensation ?? '',
    notes: app.notes ?? '',
  }
}

/** Adds https:// when someone types "linkedin.com/in/name". */
export function normalizeUrl(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  return /^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`
}

export function isValidWebUrl(value: string): boolean {
  try {
    const url = new URL(normalizeUrl(value))
    return (url.protocol === 'https:' || url.protocol === 'http:') && url.hostname.includes('.')
  } catch {
    return false
  }
}

export function isLinkedInUrl(value: string): boolean {
  if (!isValidWebUrl(value)) return false
  const host = new URL(normalizeUrl(value)).hostname.toLowerCase()
  return host === 'linkedin.com' || host.endsWith('.linkedin.com') || host === 'lnkd.in'
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim())
}

/** Whether a location field must be filled for the chosen arrangement. */
export function isLocationFieldRequired(
  field: 'city' | 'province_state' | 'country',
  arrangement: EmploymentArrangement | '',
): boolean {
  if (field === 'country') return true
  return arrangement !== 'remote'
}

export function validateApplication(values: ApplicationFormValues, today: string): FormErrors {
  const errors: FormErrors = {}
  const text = (field: FormField) => String(values[field]).trim()

  const requireText = (field: FormField, label: string, max: number) => {
    const value = text(field)
    if (!value) errors[field] = `Enter the ${label}.`
    else if (value.length > max) errors[field] = `Keep this under ${max} characters.`
  }
  const limitText = (field: FormField, max: number) => {
    if (text(field).length > max) errors[field] = `Keep this under ${max} characters.`
  }

  requireText('company_name', 'company name', LIMITS.company_name)
  requireText('job_title', 'job title', LIMITS.job_title)

  if (!values.employment_arrangement) errors.employment_arrangement = 'Choose an arrangement.'
  if (!values.source) errors.source = 'Choose where you found this role.'
  if (!values.status) errors.status = 'Choose a status.'

  for (const [field, label] of [
    ['city', 'city'],
    ['province_state', 'province or state'],
    ['country', 'country'],
  ] as const) {
    if (isLocationFieldRequired(field, values.employment_arrangement)) requireText(field, label, LIMITS[field])
    else limitText(field, LIMITS[field])
  }

  const applied = parseISODate(values.date_applied)
  if (!values.date_applied) errors.date_applied = 'Enter the date you applied.'
  else if (!applied) errors.date_applied = 'Enter a valid date.'
  else if (values.date_applied > today) errors.date_applied = 'The date applied cannot be in the future.'
  else if (applied.getFullYear() < 2000) errors.date_applied = 'Enter a date after the year 2000.'

  if (values.interview_at && !fromDateTimeLocalValue(values.interview_at)) {
    errors.interview_at = 'Enter a valid date and time.'
  }
  if (values.follow_up_date && !parseISODate(values.follow_up_date)) {
    errors.follow_up_date = 'Enter a valid date.'
  }

  const email = text('contact_email')
  if (email && (!isValidEmail(email) || email.length > LIMITS.contact_email)) {
    errors.contact_email = 'Enter a valid email address, like name@company.com.'
  }

  const linkedIn = text('contact_linkedin_url')
  if (linkedIn && (!isLinkedInUrl(linkedIn) || linkedIn.length > LIMITS.url)) {
    errors.contact_linkedin_url = 'Enter a LinkedIn profile link, like linkedin.com/in/name.'
  }

  const posting = text('job_posting_url')
  if (posting && (!isValidWebUrl(posting) || posting.length > LIMITS.url)) {
    errors.job_posting_url = 'Enter a valid web link.'
  }

  limitText('contact_name', LIMITS.contact_name)
  limitText('compensation', LIMITS.compensation)
  limitText('notes', LIMITS.notes)

  return errors
}

const orNull = (value: string) => {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

/** Turns validated form values into the exact shape the database expects. */
export function toApplicationInput(values: ApplicationFormValues): ApplicationInput {
  if (!values.employment_arrangement || !values.source) {
    throw new Error('Validate the form before converting it.')
  }
  return {
    company_name: values.company_name.trim(),
    job_title: values.job_title.trim(),
    employment_arrangement: values.employment_arrangement,
    job_posting_url: orNull(normalizeUrl(values.job_posting_url)),
    city: orNull(values.city),
    province_state: orNull(values.province_state),
    country: orNull(values.country),
    contact_name: orNull(values.contact_name),
    contact_email: orNull(values.contact_email.toLowerCase()),
    contact_linkedin_url: orNull(normalizeUrl(values.contact_linkedin_url)),
    source: values.source,
    status: values.status,
    date_applied: values.date_applied,
    interview_at: fromDateTimeLocalValue(values.interview_at),
    follow_up_date: orNull(values.follow_up_date),
    compensation: orNull(values.compensation),
    notes: orNull(values.notes),
  }
}

/* Account forms */

export function validatePassword(password: string): string | null {
  if (password.length < 8) return 'Use at least 8 characters.'
  if (password.length > 72) return 'Use 72 characters or fewer.'
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Use a mix of letters and numbers.'
  return null
}
