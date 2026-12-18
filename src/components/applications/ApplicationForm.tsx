import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { ARRANGEMENT_LABELS, SOURCE_LABELS, STATUS_META } from '../../lib/constants'
import { todayISO } from '../../lib/dates'
import {
  isLocationFieldRequired,
  LIMITS,
  toApplicationInput,
  validateApplication,
  type ApplicationFormValues,
  type FormField,
} from '../../lib/validation'
import {
  APPLICATION_SOURCES,
  APPLICATION_STATUSES,
  EMPLOYMENT_ARRANGEMENTS,
  type ApplicationInput,
  type EmploymentArrangement,
} from '../../types/application'
import { describedBy } from '../ui/a11y'
import { Field, Select, TextArea, TextInput } from '../ui/FormField'
import { SegmentedControl } from '../ui/SegmentedControl'

/** Order used to move focus to the first problem after submitting. */
const FIELD_ORDER: FormField[] = [
  'company_name',
  'job_title',
  'job_posting_url',
  'status',
  'source',
  'date_applied',
  'interview_at',
  'follow_up_date',
  'employment_arrangement',
  'city',
  'province_state',
  'country',
  'contact_name',
  'contact_email',
  'contact_linkedin_url',
  'compensation',
  'notes',
]

export type LocationSuggestions = { cities: string[]; provinces: string[]; countries: string[] }

type ApplicationFormProps = {
  formId: string
  initialValues: ApplicationFormValues
  suggestions: LocationSuggestions
  onSubmit: (input: ApplicationInput) => Promise<void>
  onDirtyChange?: (dirty: boolean) => void
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-4">
      <legend className="mb-3 text-xs font-semibold tracking-wide text-ink-3 uppercase">{title}</legend>
      {children}
    </fieldset>
  )
}

export function ApplicationForm({ formId, initialValues, suggestions, onSubmit, onDirtyChange }: ApplicationFormProps) {
  const [values, setValues] = useState(initialValues)
  const [touched, setTouched] = useState<Partial<Record<FormField, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const today = todayISO()

  const allErrors = useMemo(() => validateApplication(values, today), [values, today])
  const errorFor = (field: FormField) => (submitted || touched[field] ? allErrors[field] : undefined)

  const set = <K extends FormField>(field: K, value: ApplicationFormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }))
    onDirtyChange?.(true)
  }

  /** Common props for a text style input. */
  const bind = (field: FormField) => ({
    id: `${formId}-${field}`,
    name: field,
    value: values[field],
    invalid: Boolean(errorFor(field)),
    onChange: (event: { target: { value: string } }) =>
      set(field, event.target.value as ApplicationFormValues[typeof field]),
    onBlur: () => setTouched((current) => ({ ...current, [field]: true })),
    ...describedBy(`${formId}-${field}`, errorFor(field)),
  })

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    const firstInvalid = FIELD_ORDER.find((field) => allErrors[field])
    if (firstInvalid) {
      document.getElementById(`${formId}-${firstInvalid}`)?.focus()
      return
    }
    await onSubmit(toApplicationInput(values))
  }

  const locationRequired = (field: 'city' | 'province_state' | 'country') =>
    isLocationFieldRequired(field, values.employment_arrangement)

  return (
    <form id={formId} noValidate onSubmit={handleSubmit} className="space-y-8">
      <Section title="Role">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id={`${formId}-company_name`} label="Company" required error={errorFor('company_name')}>
            <TextInput {...bind('company_name')} autoComplete="organization" maxLength={LIMITS.company_name} placeholder="Company name" />
          </Field>
          <Field id={`${formId}-job_title`} label="Job title" required error={errorFor('job_title')}>
            <TextInput {...bind('job_title')} autoComplete="organization-title" maxLength={LIMITS.job_title} placeholder="Graduate Analyst" />
          </Field>
        </div>
        <Field id={`${formId}-job_posting_url`} label="Job posting link" error={errorFor('job_posting_url')}>
          <TextInput {...bind('job_posting_url')} type="url" inputMode="url" autoComplete="url" placeholder="https://" />
        </Field>
      </Section>

      <Section title="Progress">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id={`${formId}-status`} label="Status" required error={errorFor('status')}>
            <Select {...bind('status')}>
              {APPLICATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_META[s].label}
                </option>
              ))}
            </Select>
          </Field>
          <Field id={`${formId}-source`} label="Found on" required error={errorFor('source')}>
            <Select {...bind('source')}>
              <option value="" disabled>
                Choose a source
              </option>
              {APPLICATION_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {SOURCE_LABELS[s]}
                </option>
              ))}
            </Select>
          </Field>
          <Field id={`${formId}-date_applied`} label="Date applied" required error={errorFor('date_applied')}>
            <TextInput {...bind('date_applied')} type="date" max={today} />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id={`${formId}-interview_at`} label="Interview date and time" error={errorFor('interview_at')}>
            <TextInput {...bind('interview_at')} type="datetime-local" />
          </Field>
          <Field id={`${formId}-follow_up_date`} label="Follow up on" error={errorFor('follow_up_date')}>
            <TextInput {...bind('follow_up_date')} type="date" />
          </Field>
        </div>
      </Section>

      <Section title="Location">
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink">
            Arrangement
            <span className="text-danger" aria-hidden>
              {' '}
              *
            </span>
          </span>
          <SegmentedControl<EmploymentArrangement | ''>
            id={`${formId}-employment_arrangement`}
            label="Employment arrangement"
            value={values.employment_arrangement}
            invalid={Boolean(errorFor('employment_arrangement'))}
            onChange={(value) => set('employment_arrangement', value)}
            options={EMPLOYMENT_ARRANGEMENTS.map((a) => ({ value: a, label: ARRANGEMENT_LABELS[a] }))}
            className="w-full sm:w-auto"
          />
          {errorFor('employment_arrangement') && (
            <p id={`${formId}-employment_arrangement-error`} className="text-sm text-danger" role="alert">
              {errorFor('employment_arrangement')}
            </p>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id={`${formId}-city`} label="City" required={locationRequired('city')} error={errorFor('city')}>
            <TextInput {...bind('city')} list={`${formId}-cities`} autoComplete="address-level2" maxLength={LIMITS.city} />
          </Field>
          <Field
            id={`${formId}-province_state`}
            label="Province or state"
            required={locationRequired('province_state')}
            error={errorFor('province_state')}
          >
            <TextInput {...bind('province_state')} list={`${formId}-provinces`} autoComplete="address-level1" maxLength={LIMITS.province_state} />
          </Field>
          <Field id={`${formId}-country`} label="Country" required error={errorFor('country')}>
            <TextInput {...bind('country')} list={`${formId}-countries`} autoComplete="country-name" maxLength={LIMITS.country} />
          </Field>
        </div>
        <datalist id={`${formId}-cities`}>{suggestions.cities.map((v) => <option key={v} value={v} aria-label={v} />)}</datalist>
        <datalist id={`${formId}-provinces`}>{suggestions.provinces.map((v) => <option key={v} value={v} aria-label={v} />)}</datalist>
        <datalist id={`${formId}-countries`}>{suggestions.countries.map((v) => <option key={v} value={v} aria-label={v} />)}</datalist>
      </Section>

      <Section title="Contact">
        <Field id={`${formId}-contact_name`} label="Recruiter or contact name" error={errorFor('contact_name')}>
          <TextInput {...bind('contact_name')} autoComplete="off" maxLength={LIMITS.contact_name} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id={`${formId}-contact_email`} label="Contact email" error={errorFor('contact_email')}>
            <TextInput {...bind('contact_email')} type="email" inputMode="email" autoComplete="off" placeholder="name@company.com" />
          </Field>
          <Field id={`${formId}-contact_linkedin_url`} label="LinkedIn profile" error={errorFor('contact_linkedin_url')}>
            <TextInput {...bind('contact_linkedin_url')} type="url" inputMode="url" autoComplete="off" placeholder="linkedin.com/in/" />
          </Field>
        </div>
      </Section>

      <Section title="More">
        <Field id={`${formId}-compensation`} label="Salary or compensation" error={errorFor('compensation')}>
          <TextInput {...bind('compensation')} maxLength={LIMITS.compensation} placeholder="R420 000 per year" />
        </Field>
        <Field
          id={`${formId}-notes`}
          label="Notes"
          error={errorFor('notes')}
          hint={`${values.notes.length} of ${LIMITS.notes} characters`}
        >
          <TextArea
            {...bind('notes')}
            {...describedBy(`${formId}-notes`, errorFor('notes'), 'counter')} maxLength={LIMITS.notes}
            rows={4}
            placeholder="Interview prep, people you spoke to, next steps"
          />
        </Field>
      </Section>
    </form>
  )
}
