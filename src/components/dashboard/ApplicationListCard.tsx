import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Application } from '../../types/application'
import { Card, CardHeader } from '../ui/Card'
import { CompanyAvatar } from '../ui/CompanyAvatar'

type ApplicationListCardProps = {
  title: string
  icon: ReactNode
  items: Application[]
  /** What to show on the right of each row. */
  meta: (application: Application) => ReactNode
  emptyText: string
  action?: ReactNode
  children?: ReactNode
}

/** Compact list of applications used on the dashboard. */
export function ApplicationListCard({ title, icon, items, meta, emptyText, action, children }: ApplicationListCardProps) {
  return (
    <Card className="flex flex-col p-5 sm:p-6">
      <CardHeader title={title} icon={icon} action={action} />
      {items.length === 0 ? (
        <p className="mt-4 rounded-xl bg-surface-2 px-4 py-6 text-center text-sm text-ink-3">{emptyText}</p>
      ) : (
        <ul className="-mx-2 mt-3 divide-y divide-line">
          {items.map((app) => (
            <li key={app.id}>
              <Link
                to={`/applications/${app.id}`}
                className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-surface-2"
              >
                <CompanyAvatar name={app.company_name} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">{app.company_name}</span>
                  <span className="block truncate text-xs text-ink-2">{app.job_title}</span>
                </span>
                <span className="shrink-0 text-right text-xs text-ink-2">{meta(app)}</span>
                <ChevronRight className="size-4 shrink-0 text-ink-3" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {children}
    </Card>
  )
}
