import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

type Option<T extends string> = { value: T; label: string; icon?: ReactNode }

type SegmentedControlProps<T extends string> = {
  value: T
  onChange: (value: T) => void
  options: readonly Option<T>[]
  label: string
  className?: string
  size?: 'sm' | 'md'
  /** Show only icons, keeping labels for screen readers. */
  iconOnly?: boolean
  /** Id for the first option, so a form label or error can move focus here. */
  id?: string
  invalid?: boolean
}

/** iOS style segmented control, built as an accessible radio group. */
export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
  size = 'md',
  iconOnly = false,
  id,
  invalid,
}: SegmentedControlProps<T>) {
  const hasSelection = options.some((option) => option.value === value)
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = (index + step + options.length) % options.length
    onChange(options[next].value)
    refs.current[next]?.focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid && id ? `${id}-error` : undefined}
      className={cn('inline-flex rounded-full bg-surface-3/60 p-1', invalid && 'ring-2 ring-danger/60', className)}
    >
      {options.map((option, index) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[index] = el
            }}
            id={index === 0 ? id : undefined}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={iconOnly ? option.label : undefined}
            title={iconOnly ? option.label : undefined}
            tabIndex={selected || (!hasSelection && index === 0) ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              'inline-flex flex-1 items-center justify-center gap-1.5 rounded-full font-medium whitespace-nowrap transition duration-200',
              size === 'sm' ? 'h-8 px-3 text-[13px]' : 'h-9 px-4 text-sm',
              selected ? 'bg-surface text-ink shadow-sm dark:bg-surface-3' : 'text-ink-2 hover:text-ink',
            )}
          >
            {option.icon}
            {!iconOnly && option.label}
          </button>
        )
      })}
    </div>
  )
}
