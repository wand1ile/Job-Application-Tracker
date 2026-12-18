import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarClock,
  CalendarDays,
  ChevronLeft,
  Globe,
  History,
  Mail,
  MapPin,
  Pencil,
  StickyNote,
  Trash2,
  UserRound,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { StatusTimeline } from '../components/applications/StatusTimeline'
import { DataGate } from '../components/DataGate'
import { Button, ButtonLink } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { CompanyAvatar } from '../components/ui/CompanyAvatar'
import { EmptyState } from '../components/ui/Feedback'
import { StatusSelect } from '../components/ui/StatusBadge'
import { useApplications, useEditor, useToast } from '../hooks/useContexts'
import { ARRANGEMENT_LABELS, SOURCE_LABELS, STATUS_META } from '../lib/constants'
import { formatDate, formatDateTime, formatRelativeDay } from '../lib/dates'
import { friendlyError } from '../lib/errors'
import { formatLocation } from '../lib/format'
import type { Application, ApplicationStatus } from '../types/application'

function Detail({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-[18px] shrink-0 text-ink-3" aria-hidden />
      <div className="min-w-0">
        <dt className="text-xs text-ink-3">{label}</dt>
        <dd className="mt-0.5 text-[15px] break-words text-ink">{children}</dd>
      </div>
    </div>
  )
}

const notSet = <span className="text-ink-3">Not set</span>

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
      {children}
      <ArrowUpRight className="size-3.5 shrink-0" aria-hidden />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  )
}

function ApplicationDetail({ app }: { app: Application }) {
  const { history, changeStatus } = useApplications()
  const { openEdit, confirmDelete } = useEditor()
  const toast = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    document.title = `${app.company_name} · Job Tracker`
  }, [app.company_name])

  const changes = useMemo(
    () =>
      history
        .filter((h) => h.application_id === app.id)
        .sort((a, b) => a.changed_at.localeCompare(b.changed_at) || a.id.localeCompare(b.id)),
    [history, app.id],
  )

  const onStatusChange = async (status: ApplicationStatus) => {
    try {
      await changeStatus(app.id, status)
      toast.success(`Moved to ${STATUS_META[status].label}`)
    } catch (error) {
      toast.error('Could not update status', friendlyError(error))
    }
  }

  return (
    <div className="animate-fade-up">
      <Link
        to="/applications"
        className="-ml-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[15px] font-medium text-accent hover:bg-accent-soft"
      >
        <ChevronLeft className="size-5" aria-hidden />
        Applications
      </Link>

      <header className="mt-4 mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <CompanyAvatar name={app.company_name} size="lg" />
          <div className="min-w-0">
            <h1 className="text-[26px] leading-tight font-bold tracking-tight break-words text-ink sm:text-3xl">{app.job_title}</h1>
            <p className="mt-1 text-[17px] text-ink-2">{app.company_name}</p>
            <div className="mt-3">
              <StatusSelect status={app.status} context={app.company_name} onChange={onStatusChange} />
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => openEdit(app)} icon={<Pencil className="size-4" aria-hidden />}>
            Edit
          </Button>
          <Button
            variant="quiet-danger"
            size="sm"
            onClick={() => confirmDelete(app, () => navigate('/applications', { replace: true }))}
            icon={<Trash2 className="size-4" aria-hidden />}
          >
            Delete
          </Button>
        </div>
      </header>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
        <div className="space-y-4 sm:space-y-5 lg:col-span-2">
          <Card className="p-5 sm:p-6">
            <CardHeader title="Details" />
            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
              <Detail icon={CalendarDays} label="Date applied">
                {formatDate(app.date_applied)} <span className="text-ink-3">· {formatRelativeDay(app.date_applied)}</span>
              </Detail>
              <Detail icon={Globe} label="Found on">
                {SOURCE_LABELS[app.source]}
              </Detail>
              <Detail icon={MapPin} label="Location">
                {formatLocation(app, true) || notSet}
              </Detail>
              <Detail icon={BriefcaseBusiness} label="Arrangement">
                {ARRANGEMENT_LABELS[app.employment_arrangement]}
              </Detail>
              <Detail icon={CalendarClock} label="Interview">
                {app.interview_at ? formatDateTime(app.interview_at) : notSet}
              </Detail>
              <Detail icon={CalendarClock} label="Follow up on">
                {app.follow_up_date ? formatDate(app.follow_up_date) : notSet}
              </Detail>
              <Detail icon={Wallet} label="Compensation">
                {app.compensation ?? notSet}
              </Detail>
              <Detail icon={ArrowUpRight} label="Job posting">
                {app.job_posting_url ? <ExternalLink href={app.job_posting_url}>Open posting</ExternalLink> : notSet}
              </Detail>
            </dl>
          </Card>

          <Card className="p-5 sm:p-6">
            <CardHeader title="Notes" icon={<StickyNote className="size-4" />} />
            {app.notes ? (
              <p className="mt-4 text-[15px] leading-relaxed whitespace-pre-wrap text-ink">{app.notes}</p>
            ) : (
              <p className="mt-4 text-sm text-ink-3">
                No notes yet.{' '}
                <button type="button" onClick={() => openEdit(app)} className="font-medium text-accent hover:underline">
                  Add some
                </button>
              </p>
            )}
          </Card>
        </div>

        <div className="space-y-4 sm:space-y-5">
          <Card className="p-5 sm:p-6">
            <CardHeader title="Contact" icon={<UserRound className="size-4" />} />
            {app.contact_name || app.contact_email || app.contact_linkedin_url ? (
              <dl className="mt-5 space-y-4">
                {app.contact_name && (
                  <Detail icon={UserRound} label="Name">
                    {app.contact_name}
                  </Detail>
                )}
                {app.contact_email && (
                  <Detail icon={Mail} label="Email">
                    <a href={`mailto:${app.contact_email}`} className="text-accent hover:underline">
                      {app.contact_email}
                    </a>
                  </Detail>
                )}
                {app.contact_linkedin_url && (
                  <Detail icon={Globe} label="LinkedIn">
                    <ExternalLink href={app.contact_linkedin_url}>View profile</ExternalLink>
                  </Detail>
                )}
              </dl>
            ) : (
              <p className="mt-4 text-sm text-ink-3">No contact details recorded.</p>
            )}
          </Card>

          <Card className="p-5 sm:p-6">
            <CardHeader title="History" icon={<History className="size-4" />} />
            <div className="mt-5">
              <StatusTimeline changes={changes} />
            </div>
            <p className="mt-5 border-t border-line pt-4 text-xs text-ink-3">
              Last updated {formatDateTime(app.updated_at)}
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}

function DetailOrMissing() {
  const { id } = useParams()
  const { applications } = useApplications()
  const app = applications.find((a) => a.id === id)

  if (!app) {
    return (
      <Card>
        <EmptyState
          icon={<BriefcaseBusiness />}
          title="Application not found"
          description="It may have been deleted, possibly on another device."
          action={<ButtonLink to="/applications">Back to applications</ButtonLink>}
        />
      </Card>
    )
  }
  return <ApplicationDetail app={app} />
}

export default function ApplicationDetailPage() {
  return (
    <DataGate>
      <DetailOrMissing />
    </DataGate>
  )
}
