import { Download, KeyRound, LogOut, Monitor, Moon, Palette, Sun, UserRound } from 'lucide-react'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { PasswordInput } from '../components/auth/PasswordInput'
import { PageHeader } from '../components/layout/PageHeader'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { Field, TextInput } from '../components/ui/FormField'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import type { ThemePreference } from '../context/contexts'
import { useApplications, useAuth, useTheme, useToast } from '../hooks/useContexts'
import { applicationsToCsv, downloadTextFile } from '../lib/csv'
import { formatDate, todayISO } from '../lib/dates'
import { friendlyError } from '../lib/errors'
import { validatePassword } from '../lib/validation'
import { fetchProfile, saveProfileName } from '../services/profiles'

function Section({ title, description, icon, children }: { title: string; description?: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Card className="p-5 sm:p-6">
      <CardHeader title={title} description={description} icon={icon} />
      <div className="mt-5">{children}</div>
    </Card>
  )
}

function ProfileSection() {
  const { user } = useAuth()
  const toast = useToast()
  const [name, setName] = useState<string>(() => String(user?.user_metadata.full_name ?? ''))
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user) return
    let active = true
    fetchProfile(user.id)
      .then((profile) => {
        if (active && profile?.full_name) setName(profile.full_name)
      })
      .catch(() => {
        // The name from the sign in record is already shown, so nothing to do.
      })
    return () => {
      active = false
    }
  }, [user])

  if (!user) return null
  const createdOn = user.created_at ? formatDate(user.created_at.slice(0, 10)) : ''

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    try {
      await saveProfileName(user.id, name)
      toast.success('Profile saved')
    } catch (error) {
      toast.error('Could not save profile', friendlyError(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Section title="Account" description="Your details on every device" icon={<UserRound className="size-4" />}>
      <form onSubmit={onSubmit} className="space-y-4">
        <dl className="grid gap-4 rounded-xl bg-surface-2 p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-ink-3">Email</dt>
            <dd className="mt-0.5 font-medium break-all text-ink">{user.email}</dd>
          </div>
          <div>
            <dt className="text-ink-3">Member since</dt>
            <dd className="mt-0.5 font-medium text-ink">{createdOn}</dd>
          </div>
        </dl>
        <Field id="full-name" label="Full name">
          <TextInput id="full-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />
        </Field>
        <div className="flex justify-end">
          <Button type="submit" size="sm" loading={saving}>
            Save profile
          </Button>
        </div>
      </form>
    </Section>
  )
}

function AppearanceSection() {
  const { preference, setPreference } = useTheme()
  return (
    <Section title="Appearance" description="Choose a theme, or follow your device" icon={<Palette className="size-4" />}>
      <SegmentedControl<ThemePreference>
        label="Theme"
        value={preference}
        onChange={setPreference}
        className="w-full sm:w-auto"
        options={[
          { value: 'light', label: 'Light', icon: <Sun className="size-4" aria-hidden /> },
          { value: 'dark', label: 'Dark', icon: <Moon className="size-4" aria-hidden /> },
          { value: 'system', label: 'System', icon: <Monitor className="size-4" aria-hidden /> },
        ]}
      />
    </Section>
  )
}

function PasswordSection() {
  const { updatePassword } = useAuth()
  const toast = useToast()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const problem = validatePassword(password)
    if (problem) return setError(problem)
    if (password !== confirm) return setError('The passwords do not match.')
    setError(null)
    setSaving(true)
    try {
      await updatePassword(password)
      setPassword('')
      setConfirm('')
      toast.success('Password changed')
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Section title="Password" description="Use at least 8 characters, with letters and numbers" icon={<KeyRound className="size-4" />}>
      <form noValidate onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="settings-new-password" label="New password" required>
            <PasswordInput id="settings-new-password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} invalid={!!error} />
          </Field>
          <Field id="settings-confirm-password" label="Confirm new password" required>
            <PasswordInput id="settings-confirm-password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} invalid={!!error} />
          </Field>
        </div>
        {error && (
          <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex justify-end">
          <Button type="submit" size="sm" loading={saving} disabled={!password}>
            Change password
          </Button>
        </div>
      </form>
    </Section>
  )
}

function DataSection() {
  const { applications, state } = useApplications()
  const toast = useToast()
  const exportCsv = () => {
    downloadTextFile(`job-applications-${todayISO()}.csv`, applicationsToCsv(applications))
    toast.success('Export ready', `${applications.length} applications saved as a spreadsheet file`)
  }
  return (
    <Section title="Your data" description="Download everything as a spreadsheet file (CSV) that opens in Excel or Google Sheets" icon={<Download className="size-4" />}>
      <Button
        variant="secondary"
        size="sm"
        onClick={exportCsv}
        disabled={state !== 'ready' || applications.length === 0}
        icon={<Download className="size-4" aria-hidden />}
      >
        Export {applications.length} {applications.length === 1 ? 'application' : 'applications'}
      </Button>
    </Section>
  )
}

export default function SettingsPage() {
  const { signOut } = useAuth()
  const toast = useToast()
  const [signingOut, setSigningOut] = useState(false)

  const onSignOut = async () => {
    setSigningOut(true)
    try {
      await signOut()
    } catch (error) {
      toast.error('Could not sign out', friendlyError(error))
      setSigningOut(false)
    }
  }

  return (
    <>
      <PageHeader title="Settings" />
      <div className="mx-auto max-w-3xl animate-fade-up space-y-4 sm:space-y-5">
        <ProfileSection />
        <AppearanceSection />
        <PasswordSection />
        <DataSection />
        <Card className="p-2">
          <Button variant="quiet-danger" className="w-full" onClick={onSignOut} loading={signingOut} icon={<LogOut className="size-4" aria-hidden />}>
            Sign out
          </Button>
        </Card>
      </div>
    </>
  )
}
