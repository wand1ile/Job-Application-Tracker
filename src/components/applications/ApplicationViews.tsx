import { CalendarDays, MapPin, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApplications, useEditor, useToast } from '../../hooks/useContexts'
import { ARRANGEMENT_LABELS, SOURCE_LABELS, STATUS_META } from '../../lib/constants'
import { formatShortDate } from '../../lib/dates'
import { friendlyError } from '../../lib/errors'
import { formatLocation } from '../../lib/format'
import type { Application, ApplicationStatus } from '../../types/application'
import { CompanyAvatar } from '../ui/CompanyAvatar'
import { StatusSelect } from '../ui/StatusBadge'
import { cardClasses } from '../ui/styles'
import { cn } from '../../lib/cn'

/** Shared behaviour for every row and card: status change, edit and delete. */
function useRowActions() {
  const { changeStatus } = useApplications()
  const { openEdit, confirmDelete } = useEditor()
  const toast = useToast()

  const onStatusChange = async (app: Application, status: ApplicationStatus) => {
    try {
      await changeStatus(app.id, status)
      toast.success(`Moved to ${STATUS_META[status].label}`, app.company_name)
    } catch (error) {
      toast.error('Could not update status', friendlyError(error))
    }
  }

  return { onStatusChange, openEdit, confirmDelete }
}

function RowActions({ app }: { app: Application }) {
  const { openEdit, confirmDelete } = useRowActions()
  const label = `${app.job_title} at ${app.company_name}`
  return (
    <div className="relative z-10 flex items-center gap-0.5">
      <button
        type="button"
        onClick={() => openEdit(app)}
        className="grid size-9 place-items-center rounded-full text-ink-3 transition hover:bg-surface-2 hover:text-ink"
        aria-label={`Edit ${label}`}
        title="Edit"
      >
        <Pencil className="size-4" aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => confirmDelete(app)}
        className="grid size-9 place-items-center rounded-full text-ink-3 transition hover:bg-danger-soft hover:text-danger"
        aria-label={`Delete ${label}`}
        title="Delete"
      >
        <Trash2 className="size-4" aria-hidden />
      </button>
    </div>
  )
}

/** Desktop table. The company name is a link that covers the whole row. */
export function ApplicationTable({ applications }: { applications: Application[] }) {
  const { onStatusChange } = useRowActions()

  return (
    <div className={cn(cardClasses, 'overflow-hidden')}>
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Your job applications</caption>
        <thead className="border-b border-line bg-surface-2/60 text-xs font-medium text-ink-3">
          <tr>
            <th scope="col" className="py-3 pr-3 pl-5 font-medium">Company and role</th>
            <th scope="col" className="hidden px-3 py-3 font-medium xl:table-cell">Location</th>
            <th scope="col" className="hidden px-3 py-3 font-medium lg:table-cell">Source</th>
            <th scope="col" className="px-3 py-3 font-medium whitespace-nowrap">Applied</th>
            <th scope="col" className="px-3 py-3 font-medium">Status</th>
            <th scope="col" className="py-3 pr-4 pl-3 text-right font-medium">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {applications.map((app) => (
            <tr key={app.id} className="group relative transition hover:bg-surface-2/60">
              <td className="py-3 pr-3 pl-5">
                <div className="flex items-center gap-3">
                  <CompanyAvatar name={app.company_name} />
                  <div className="min-w-0">
                    <Link
                      to={`/applications/${app.id}`}
                      className="block truncate font-medium text-ink outline-none after:absolute after:inset-0 focus-visible:underline"
                    >
                      {app.company_name}
                    </Link>
                    <p className="truncate text-ink-2">{app.job_title}</p>
                  </div>
                </div>
              </td>
              <td className="hidden px-3 py-3 text-ink-2 xl:table-cell">
                <span className="block max-w-48 truncate">{formatLocation(app)}</span>
                <span className="text-xs text-ink-3">{ARRANGEMENT_LABELS[app.employment_arrangement]}</span>
              </td>
              <td className="hidden px-3 py-3 text-ink-2 lg:table-cell">{SOURCE_LABELS[app.source]}</td>
              <td className="px-3 py-3 whitespace-nowrap text-ink-2 tabular-nums">{formatShortDate(app.date_applied)}</td>
              <td className="relative z-10 px-3 py-3">
                <StatusSelect status={app.status} context={app.company_name} onChange={(s) => onStatusChange(app, s)} />
              </td>
              <td className="py-3 pr-4 pl-3">
                <div className="flex justify-end opacity-100 transition lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
                  <RowActions app={app} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Card used for the card view and for every phone layout. */
function ApplicationCard({ app }: { app: Application }) {
  const { onStatusChange } = useRowActions()
  const location = formatLocation(app)

  return (
    <article className={cn(cardClasses, 'relative flex flex-col p-4 transition hover:shadow-overlay/30 sm:p-5')}>
      <div className="flex items-start gap-3">
        <CompanyAvatar name={app.company_name} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-semibold text-ink">
            <Link to={`/applications/${app.id}`} className="outline-none after:absolute after:inset-0 after:rounded-card focus-visible:underline">
              {app.company_name}
            </Link>
          </h3>
          <p className="truncate text-sm text-ink-2">{app.job_title}</p>
        </div>
        <div className="relative z-10 shrink-0">
          <StatusSelect status={app.status} context={app.company_name} onChange={(s) => onStatusChange(app, s)} />
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        <dl className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <dt className="sr-only">Location</dt>
            <MapPin className="size-3.5 shrink-0 text-ink-3" aria-hidden />
            <dd className="truncate">
              {location ? `${location} · ` : ''}
              {ARRANGEMENT_LABELS[app.employment_arrangement]}
            </dd>
          </div>
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">Applied</dt>
            <CalendarDays className="size-3.5 shrink-0 text-ink-3" aria-hidden />
            <dd className="tabular-nums">{formatShortDate(app.date_applied)}</dd>
          </div>
          <div>
            <dt className="sr-only">Source</dt>
            <dd className="text-ink-3">via {SOURCE_LABELS[app.source]}</dd>
          </div>
        </dl>
        <div className="-mr-2 -mb-2 shrink-0">
          <RowActions app={app} />
        </div>
      </div>
    </article>
  )
}

export function ApplicationCardGrid({ applications, forceList = false }: { applications: Application[]; forceList?: boolean }) {
  return (
    <ul className={cn('grid grid-cols-1 gap-3', !forceList && 'sm:grid-cols-2 sm:gap-4 xl:grid-cols-3')}>
      {applications.map((app) => (
        <li key={app.id} className="min-w-0">
          <ApplicationCard app={app} />
        </li>
      ))}
    </ul>
  )
}
