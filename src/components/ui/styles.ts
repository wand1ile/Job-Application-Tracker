import { cn } from '../../lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'quiet-danger'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-hover shadow-sm',
  secondary: 'bg-surface text-ink border border-line hover:bg-surface-2 shadow-sm',
  ghost: 'text-ink-2 hover:bg-surface-2 hover:text-ink',
  danger: 'bg-danger text-white hover:opacity-90 shadow-sm',
  'quiet-danger': 'text-danger hover:bg-danger-soft',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm gap-1.5 rounded-full',
  md: 'h-11 px-5 text-[15px] gap-2 rounded-full',
  lg: 'h-12 px-6 text-base gap-2 rounded-full',
  icon: 'size-11 rounded-full',
  'icon-sm': 'size-9 rounded-full',
}

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cn(
    'inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap transition duration-150 select-none',
    'active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
    className,
  )
}

export function inputClasses(invalid?: boolean, className?: string) {
  return cn(
    'block w-full rounded-xl border bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-3 sm:text-[15px]',
    'transition outline-none focus:border-accent focus:ring-4 focus:ring-accent-soft',
    'disabled:cursor-not-allowed disabled:opacity-60',
    invalid ? 'border-danger focus:border-danger focus:ring-danger-soft' : 'border-line-strong/70',
    className,
  )
}

export const cardClasses = 'rounded-card border border-line bg-surface shadow-card'
