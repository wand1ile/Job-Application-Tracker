import { Plus } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useEditor } from '../../hooks/useContexts'
import { cn } from '../../lib/cn'
import { NAV_ITEMS } from './navigation'

/** Phone and tablet navigation: four tabs with an add button in the middle. */
export function BottomNav() {
  const { openCreate } = useEditor()
  const [first, second, third, fourth] = NAV_ITEMS

  const tab = (item: (typeof NAV_ITEMS)[number]) => (
    <li className="flex-1">
      <NavLink
        to={item.to}
        end={item.end}
        className={({ isActive }) =>
          cn(
            'flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium transition',
            isActive ? 'text-accent' : 'text-ink-3 hover:text-ink-2',
          )
        }
      >
        <item.icon className="size-[22px]" strokeWidth={1.9} aria-hidden />
        {item.label}
      </NavLink>
    </li>
  )

  return (
    <nav
      aria-label="Main"
      className="glass fixed inset-x-0 bottom-0 z-30 border-t border-line pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto flex max-w-lg items-center px-2">
        {tab(first)}
        {tab(second)}
        <li className="flex flex-1 justify-center">
          <button
            type="button"
            onClick={openCreate}
            aria-label="New application"
            className="grid size-12 place-items-center rounded-full bg-accent text-white shadow-lg shadow-accent/25 transition active:scale-95"
          >
            <Plus className="size-6" strokeWidth={2.2} aria-hidden />
          </button>
        </li>
        {tab(third)}
        {tab(fourth)}
      </ul>
    </nav>
  )
}
