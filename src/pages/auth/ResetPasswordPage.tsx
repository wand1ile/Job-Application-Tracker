import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { PasswordInput } from '../../components/auth/PasswordInput'
import { Button, ButtonLink } from '../../components/ui/Button'
import { FullScreenLoader } from '../../components/ui/Feedback'
import { Field } from '../../components/ui/FormField'
import { useAuth, useToast } from '../../hooks/useContexts'
import { friendlyError } from '../../lib/errors'
import { validatePassword } from '../../lib/validation'

/** Supabase puts the reason in the address when a reset link has expired. */
function linkErrorFromUrl(): string | null {
  const params = new URLSearchParams(window.location.hash.slice(1) || window.location.search)
  return params.get('error_description')
}

/**
 * Opened from the email link. Supabase signs the user in with a short lived
 * recovery session, which allows exactly one thing here: setting a new password.
 */
export default function ResetPasswordPage() {
  const { session, loading, updatePassword } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [linkError] = useState(linkErrorFromUrl)

  if (loading) return <FullScreenLoader />

  if (!session) {
    return (
      <AuthLayout
        title="Link expired"
        subtitle={linkError ?? 'This password reset link is invalid or has already been used.'}
        footer={
          <Link to="/login" className="font-medium text-accent hover:underline">
            Back to sign in
          </Link>
        }
      >
        <ButtonLink to="/forgot-password" className="w-full">
          Send a new link
        </ButtonLink>
      </AuthLayout>
    )
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const problem = validatePassword(password)
    if (problem) return setError(problem)
    if (password !== confirm) return setError('The passwords do not match.')
    setError(null)
    setSubmitting(true)
    try {
      await updatePassword(password)
      toast.success('Password updated', 'You are signed in.')
      navigate('/', { replace: true })
    } catch (err) {
      setError(friendlyError(err))
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout title="Choose a new password" subtitle={session.user.email}>
      <form noValidate onSubmit={onSubmit} className="space-y-4">
        <Field id="new-password" label="New password" required hint="At least 8 characters, with letters and numbers.">
          <PasswordInput
            id="new-password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby="new-password-hint"
          />
        </Field>
        <Field id="confirm-password" label="Confirm new password" required>
          <PasswordInput id="confirm-password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </Field>
        {error && (
          <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" loading={submitting}>
          Save new password
        </Button>
      </form>
    </AuthLayout>
  )
}
