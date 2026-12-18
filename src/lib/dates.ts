/**
 * Date helpers.
 *
 * Calendar dates (date applied, follow up date) are stored as plain
 * "YYYY-MM-DD" strings. They are always read in local time, never through
 * `new Date("YYYY-MM-DD")`, which would treat them as UTC midnight and can
 * shift the day for anyone east or west of Greenwich.
 */

const pad = (n: number) => String(n).padStart(2, '0')

/** Local calendar date as YYYY-MM-DD. */
export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function todayISO(now: Date = new Date()): string {
  return toISODate(now)
}

/** Parses YYYY-MM-DD as local midnight. Returns null for anything else. */
export function parseISODate(value: string | null | undefined): Date | null {
  if (!value) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const [, y, m, d] = match
  const date = new Date(Number(y), Number(m) - 1, Number(d))
  if (date.getFullYear() !== Number(y) || date.getMonth() !== Number(m) - 1 || date.getDate() !== Number(d)) {
    return null
  }
  return date
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

/** Whole calendar days from `from` to `to` (positive when `to` is later). */
export function daysBetween(from: Date, to: Date): number {
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate())
  return Math.round((b - a) / 86_400_000)
}

/** Monday of the week containing `date`, at local midnight. */
export function startOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const offset = (d.getDay() + 6) % 7 // Monday = 0
  d.setDate(d.getDate() - offset)
  return d
}

const dateFormatter = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
const shortDateFormatter = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' })
const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
})
const timeFormatter = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })

/** "18 Dec 2026" style, from a YYYY-MM-DD string. */
export function formatDate(value: string | null | undefined): string {
  const date = parseISODate(value)
  return date ? dateFormatter.format(date) : ''
}

/** "18 Dec" style; adds the year only when it is not the current year. */
export function formatShortDate(value: string | null | undefined, now: Date = new Date()): string {
  const date = parseISODate(value)
  if (!date) return ''
  return date.getFullYear() === now.getFullYear() ? shortDateFormatter.format(date) : dateFormatter.format(date)
}

/** "Fri 18 Dec, 14:30" style, from a full timestamp. */
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return ''
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '' : dateTimeFormatter.format(date)
}

export function formatTime(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '' : timeFormatter.format(date)
}

const relativeFormatter = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })

/** "today", "yesterday", "3 days ago", "in 2 days". Accepts dates or timestamps. */
export function formatRelativeDay(value: string | null | undefined, now: Date = new Date()): string {
  if (!value) return ''
  const date = parseISODate(value) ?? new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const days = daysBetween(now, date)
  if (Math.abs(days) < 7) return relativeFormatter.format(days, 'day')
  if (Math.abs(days) < 30) return relativeFormatter.format(Math.round(days / 7), 'week')
  if (Math.abs(days) < 365) return relativeFormatter.format(Math.round(days / 30), 'month')
  return relativeFormatter.format(Math.round(days / 365), 'year')
}

/** Converts a stored timestamp into the value a datetime-local input expects. */
export function toDateTimeLocalValue(iso: string | null | undefined): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return `${toISODate(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** Converts a datetime-local input value (local time) into an ISO timestamp. */
export function fromDateTimeLocalValue(value: string): string | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}
