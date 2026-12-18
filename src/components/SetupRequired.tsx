import { CircleAlert } from 'lucide-react'
import type { SupabaseConfig } from '../lib/config'
import { AppLogo } from './layout/AppLogo'

const MESSAGES = {
  missing: 'The app cannot find your Supabase project details yet.',
  invalid_url: 'The Supabase project URL is not a valid https address.',
  secret_key:
    'The key you added is a secret (service role) key. It must never be used in a website, because anyone could read it. Use the publishable key instead.',
}

/** Shown instead of the app when the environment variables are missing or unsafe. */
export function SetupRequired({ reason }: { reason: Extract<SupabaseConfig, { ok: false }>['reason'] }) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl animate-fade-up rounded-card border border-line bg-surface p-6 shadow-card sm:p-8">
        <AppLogo withName />
        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-danger-soft p-4 text-sm text-ink">
          <CircleAlert className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden />
          <p>{MESSAGES[reason]}</p>
        </div>
        <h1 className="mt-6 text-xl font-semibold tracking-tight">Connect your Supabase project</h1>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-[15px] text-ink-2 marker:text-ink-3">
          <li>
            In Supabase, open <strong className="text-ink">Project Settings</strong>, then{' '}
            <strong className="text-ink">API Keys</strong> (or <strong className="text-ink">Data API</strong> for the URL).
          </li>
          <li>
            Copy <code className="rounded bg-surface-2 px-1.5 py-0.5 text-[13px]">.env.example</code> to a new file
            named <code className="rounded bg-surface-2 px-1.5 py-0.5 text-[13px]">.env</code> in the project folder.
          </li>
          <li>
            Fill in <code className="rounded bg-surface-2 px-1.5 py-0.5 text-[13px]">VITE_SUPABASE_URL</code> and{' '}
            <code className="rounded bg-surface-2 px-1.5 py-0.5 text-[13px]">VITE_SUPABASE_PUBLISHABLE_KEY</code>.
          </li>
          <li>Stop and restart the app so it picks up the new values.</li>
          <li>On Vercel, add the same two values under Settings, Environment Variables, then redeploy.</li>
        </ol>
        <p className="mt-6 text-sm text-ink-3">Full instructions are in the README file.</p>
      </div>
    </main>
  )
}
