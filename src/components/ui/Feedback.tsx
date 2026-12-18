import { CircleAlert, LoaderCircle, RefreshCw } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Button } from './Button'

export function Spinner({ className, label = 'Loading' }: { className?: string; label?: string }) {
  return (
    <output className="inline-flex">
      <LoaderCircle className={cn('size-5 animate-spin text-ink-3', className)} aria-hidden />
      <span className="sr-only">{label}</span>
    </output>
  )
}

export function FullScreenLoader() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <Spinner className="size-6" />
    </div>
  )
}

type EmptyStateProps = {
  icon: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  className?: string
  compact?: boolean
}

export function EmptyState({ icon, title, description, action, className, compact }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center text-center', compact ? 'px-4 py-8' : 'px-6 py-16', className)}>
      <div
        className={cn(
          'grid place-items-center rounded-2xl bg-surface-2 text-ink-3',
          compact ? 'mb-3 size-10 [&_svg]:size-5' : 'mb-4 size-14 [&_svg]:size-7',
        )}
        aria-hidden
      >
        {icon}
      </div>
      <p className={cn('font-semibold tracking-tight text-ink', compact ? 'text-sm' : 'text-lg')}>{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-2">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <EmptyState
      icon={<CircleAlert />}
      title="Something went wrong"
      description={message}
      action={
        onRetry && (
          <Button variant="secondary" onClick={onRetry} icon={<RefreshCw className="size-4" aria-hidden />}>
            Try again
          </Button>
        )
      }
    />
  )
}

/** Grey placeholder blocks shown while data loads. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-xl bg-surface-2', className)} aria-hidden />
}
