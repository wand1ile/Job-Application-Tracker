import type { Application, ApplicationStatus, StatusChange } from '../types/application'

let counter = 0

/** Builds a realistic application for tests, with sensible defaults. */
export function makeApplication(overrides: Partial<Application> = {}): Application {
  counter += 1
  return {
    id: `app-${counter}`,
    user_id: 'user-1',
    company_name: `Company ${counter}`,
    job_title: 'Graduate Analyst',
    employment_arrangement: 'hybrid',
    job_posting_url: null,
    city: 'Johannesburg',
    province_state: 'Gauteng',
    country: 'South Africa',
    contact_name: null,
    contact_email: null,
    contact_linkedin_url: null,
    source: 'linkedin',
    status: 'applied',
    date_applied: '2026-12-01',
    interview_at: null,
    follow_up_date: null,
    compensation: null,
    notes: null,
    created_at: '2026-12-01T08:00:00.000Z',
    updated_at: '2026-12-01T08:00:00.000Z',
    ...overrides,
  }
}

/** Builds the status history an application would have after the given path. */
export function historyFor(app: Application, path: ApplicationStatus[]): StatusChange[] {
  return path.map((to, i) => ({
    id: `${app.id}-h${i}`,
    application_id: app.id,
    user_id: app.user_id,
    from_status: i === 0 ? null : path[i - 1],
    to_status: to,
    changed_at: `2026-12-${String(i + 1).padStart(2, '0')}T10:00:00.000Z`,
  }))
}
