import { useEffect, type ReactNode } from 'react'
import { AppLogo } from '../layout/AppLogo'

type AuthLayoutProps = {
  title: string
  subtitle?: ReactNode
  children: ReactNode
  footer?: ReactNode
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  useEffect(() => {
    document.title = `${title} · Job Tracker`
  }, [title])

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 pt-[calc(env(safe-area-inset-top)+2rem)] pb-[calc(env(safe-area-inset-bottom)+2rem)]">
      <div className="w-full max-w-[400px] animate-fade-up">
        <div className="mb-8 flex flex-col items-center text-center">
          <AppLogo size="lg" />
          <h1 className="mt-5 text-[28px] font-bold tracking-tight text-ink">{title}</h1>
          {subtitle && <p className="mt-2 text-[15px] text-ink-2">{subtitle}</p>}
        </div>
        <div className="rounded-card border border-line bg-surface p-6 shadow-card sm:p-8">{children}</div>
        {footer && <div className="mt-6 text-center text-sm text-ink-2">{footer}</div>}
      </div>
    </main>
  )
}
