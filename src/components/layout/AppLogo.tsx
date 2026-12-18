import { BriefcaseBusiness } from 'lucide-react'
import { cn } from '../../lib/cn'

export function AppLogo({ size = 'md', withName = false }: { size?: 'md' | 'lg'; withName?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        aria-hidden
        className={cn(
          'grid place-items-center bg-gradient-to-b from-[#2e8bff] to-[#0066d6] text-white shadow-sm',
          size === 'md' ? 'size-8 rounded-[10px]' : 'size-12 rounded-[14px]',
        )}
      >
        <BriefcaseBusiness className={size === 'md' ? 'size-[18px]' : 'size-6'} strokeWidth={2} />
      </span>
      {withName && <span className="text-[17px] font-semibold tracking-tight text-ink">Job Tracker</span>}
    </span>
  )
}
