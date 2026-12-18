import { MailCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { PasswordInput } from '../../components/auth/PasswordInput'
import { Button } from '../../components/ui/Button'
import { Field, TextInput } from '../../components/ui/FormField'
import { useAuth } from '../../hooks/useContexts'
import { friendlyError } from '../../lib/errors'
import { isValidEmail, validatePassword } from '../../lib/validation'

type Errors = Partial<Record<'name' | 'email' | 'password' | 'confirm' | 'form', string>>

export default function SignUpPage() {
  const { signUp } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const next: Errors = {}
    if (!name.trim()) next.name = 'Enter your name.'
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.'
    const passwordProblem = validatePassword(password)
    if (passwordProblem) next.password = passwordProblem
    if (confirm !== password) next.confirm = 'The passwords do not match.'
    setErrors(next)
    if (Object.keys(next).length) {
      document.getElementById(Object.keys(next)[0])?.focus()
      return
    }

    setSubmitting(true)
    try {
      const { needsConfirmation } = await signUp(email, password, name)
      if (needsConfirmation) setSentTo(email.trim())
    } catch (err) {
      setErrors({ form: friendlyError(err) })
    } finally {
      setSubmitting(false)
    }
  }

  if (sentTo) {
    return (
      <AuthLayout title="Check your email" footer={<Link to="/login" className="font-medium text-accent hover:underline">Back to sign in</Link>}>
        <div className="flex flex-col items-center text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent" aria-hidden>
            <MailCheck className="size-6" />
          </span>
          <p className="mt-4 text-[15px] text-ink-2">
            We sent a confirmation link to <strong className="text-ink">{sentTo}</strong>. Open it on any device to
            activate your account, then sign in.
          </p>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Track every application, from any device."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-accent hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form noValidate onSubmit={onSubmit} className="space-y-4">
        <Field id="name" label="Full name" required error={errors.name}>
          <TextInput id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} invalid={!!errors.name} maxLength={120} />
        </Field>
        <Field id="email" label="Email" required error={errors.email}>
          <TextInput
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            invalid={!!errors.email}
          />
        </Field>
        <Field id="password" label="Password" required error={errors.password} hint="At least 8 characters, with letters and numbers.">
          <PasswordInput
            id="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            invalid={!!errors.password}
            aria-describedby={errors.password ? 'password-error' : 'password-hint'}
          />
        </Field>
        <Field id="confirm" label="Confirm password" required error={errors.confirm}>
          <PasswordInput
            id="confirm"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            invalid={!!errors.confirm}
          />
        </Field>
        {errors.form && (
          <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
            {errors.form}
          </p>
        )}
        <Button type="submit" className="w-full" loading={submitting}>
          Create account
        </Button>
      </form>
    </AuthLayout>
  )
}
