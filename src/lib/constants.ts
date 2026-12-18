import type { ApplicationSource, ApplicationStatus, EmploymentArrangement } from '../types/application'

export const APP_NAME = 'Job Tracker'

type StatusMeta = {
  label: string
  description: string
  /** Tailwind classes for a soft tinted badge. */
  badge: string
  /** Small solid dot. */
  dot: string
  /** Chart colours for light and dark themes. */
  chart: { light: string; dark: string }
}

/** One source of truth for how each status looks everywhere in the app. */
export const STATUS_META: Record<ApplicationStatus, StatusMeta> = {
  applied: {
    label: 'Applied',
    description: 'Waiting to hear back',
    badge: 'bg-blue-500/10 text-blue-700 ring-blue-500/20 dark:text-blue-300 dark:bg-blue-400/15 dark:ring-blue-400/25',
    dot: 'bg-blue-500',
    chart: { light: '#3b82f6', dark: '#60a5fa' },
  },
  interviewing: {
    label: 'Interviewing',
    description: 'In the interview process',
    badge:
      'bg-violet-500/10 text-violet-700 ring-violet-500/20 dark:text-violet-300 dark:bg-violet-400/15 dark:ring-violet-400/25',
    dot: 'bg-violet-500',
    chart: { light: '#8b5cf6', dark: '#a78bfa' },
  },
  offer: {
    label: 'Offer',
    description: 'Offer received',
    badge:
      'bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300 dark:bg-emerald-400/15 dark:ring-emerald-400/25',
    dot: 'bg-emerald-500',
    chart: { light: '#10b981', dark: '#34d399' },
  },
  rejected: {
    label: 'Rejected',
    description: 'Not successful',
    badge: 'bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-300 dark:bg-rose-400/15 dark:ring-rose-400/25',
    dot: 'bg-rose-500',
    chart: { light: '#f43f5e', dark: '#fb7185' },
  },
  withdrawn: {
    label: 'Withdrawn',
    description: 'You withdrew',
    badge: 'bg-zinc-500/10 text-zinc-600 ring-zinc-500/20 dark:text-zinc-300 dark:bg-zinc-400/15 dark:ring-zinc-400/25',
    dot: 'bg-zinc-400',
    chart: { light: '#a1a1aa', dark: '#71717a' },
  },
}

export const ARRANGEMENT_LABELS: Record<EmploymentArrangement, string> = {
  on_site: 'On site',
  remote: 'Remote',
  hybrid: 'Hybrid',
}

export const SOURCE_LABELS: Record<ApplicationSource, string> = {
  linkedin: 'LinkedIn',
  company_website: 'Company website',
  referral: 'Referral',
  recruiter: 'Recruiter',
  indeed: 'Indeed',
  glassdoor: 'Glassdoor',
  other: 'Other',
}

/** Neutral chart palette for non status charts (sources, arrangements). */
export const NEUTRAL_CHART = {
  light: { primary: '#0071e3', secondary: '#86868b', grid: '#e5e5ea', text: '#6e6e73', muted: '#d2d2d7' },
  dark: { primary: '#0a84ff', secondary: '#98989d', grid: '#2c2c2e', text: '#98989d', muted: '#3a3a3c' },
} as const

/** A restrained series palette, used for arrangement and source breakdowns. */
export const SERIES_COLORS = {
  light: ['#0071e3', '#5e5ce6', '#30b0c7', '#ff9f0a', '#34c759', '#bf5af2', '#8e8e93'],
  dark: ['#0a84ff', '#7d7aff', '#40c8e0', '#ffb340', '#30d158', '#da8fff', '#98989d'],
} as const
