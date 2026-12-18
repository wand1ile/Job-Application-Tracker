import { ChartPie, LayoutDashboard, Rows3, Settings, type LucideIcon } from 'lucide-react'

export type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean }

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/applications', label: 'Applications', icon: Rows3 },
  { to: '/analytics', label: 'Analytics', icon: ChartPie },
  { to: '/settings', label: 'Settings', icon: Settings },
]
