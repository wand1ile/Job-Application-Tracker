import { Plus } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth, useEditor } from '../../hooks/useContexts'
import { cn } from '../../lib/cn'
import { displayName } from '../../lib/user'
import { Button } from '../ui/Button'
import { AppLogo } from './AppLogo'
import { NAV_ITEMS } from './navigation'

/** Desktop navigation, shown from large screens up. */
export function Sidebar() {
  const { user } = useAuth()
  const { openCreate } = useEditor()
  const name = displayName(user?.user_metadata.full_name, user?.email)

  return (
    <aside className="glass fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line lg:flex">
      <div className="flex h-16 items-center px-5">
        <Link to="/" className="rounded-lg" aria-label="Job Tracker home">
          <AppLogo withName />
        </Link>
      </div>

      <div className="px-4 pb-4">
        <Button className="w-full" onClick={openCreate} icon={<Plus className="size-4" aria-hidden />}>
          New application
        </Button>
      </div>

      <nav aria-label="Main" className="flex-1 px-3">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'flex h-10 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition',
                    isActive ? 'bg-accent-soft text-accent' : 'text-ink-2 hover:bg-surface-2 hover:text-ink',
                  )
                }
              >
                <Icon className="size-[18px]" aria-hidden />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <Link
        to="/settings"
        className="m-3 flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-surface-2"
        aria-label={`Account settings for ${name}`}
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-3 text-sm font-semibold text-ink-2" aria-hidden>
          {name.slice(0, 1).toUpperCase()}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-ink">{name}</span>
          <span className="block truncate text-xs text-ink-3">{user?.email}</span>
        </span>
      </Link>
    </aside>
  )
}
