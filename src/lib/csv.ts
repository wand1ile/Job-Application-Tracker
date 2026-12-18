import type { Application } from '../types/application'
import { ARRANGEMENT_LABELS, SOURCE_LABELS, STATUS_META } from './constants'

const COLUMNS: [header: string, value: (a: Application) => string | null][] = [
  ['Company', (a) => a.company_name],
  ['Job title', (a) => a.job_title],
  ['Status', (a) => STATUS_META[a.status].label],
  ['Date applied', (a) => a.date_applied],
  ['Arrangement', (a) => ARRANGEMENT_LABELS[a.employment_arrangement]],
  ['City', (a) => a.city],
  ['Province or state', (a) => a.province_state],
  ['Country', (a) => a.country],
  ['Source', (a) => SOURCE_LABELS[a.source]],
  ['Contact name', (a) => a.contact_name],
  ['Contact email', (a) => a.contact_email],
  ['Contact LinkedIn', (a) => a.contact_linkedin_url],
  ['Job posting', (a) => a.job_posting_url],
  ['Interview', (a) => a.interview_at],
  ['Follow up date', (a) => a.follow_up_date],
  ['Compensation', (a) => a.compensation],
  ['Notes', (a) => a.notes],
  ['Last updated', (a) => a.updated_at],
]

function escapeCell(value: string | null): string {
  if (value === null || value === '') return ''
  // Stop spreadsheet apps from running text that looks like a formula.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

export function applicationsToCsv(applications: readonly Application[]): string {
  const header = COLUMNS.map(([h]) => h).join(',')
  const rows = applications.map((a) => COLUMNS.map(([, get]) => escapeCell(get(a))).join(','))
  return [header, ...rows].join('\r\n')
}

export function downloadTextFile(filename: string, contents: string, type = 'text/csv;charset=utf-8'): void {
  // The byte order mark helps Excel open accented characters correctly.
  const blob = new Blob(['\ufeff', contents], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
