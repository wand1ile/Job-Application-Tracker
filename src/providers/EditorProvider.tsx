import { useCallback, useId, useMemo, useState, type ReactNode } from 'react'
import { ApplicationForm, type LocationSuggestions } from '../components/applications/ApplicationForm'
import { Button } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { EditorContext, type EditorContextValue } from '../context/contexts'
import { useApplications, useToast } from '../hooks/useContexts'
import { todayISO } from '../lib/dates'
import { friendlyError } from '../lib/errors'
import { byDateAppliedDesc } from '../lib/stats'
import { emptyFormValues, valuesFromApplication } from '../lib/validation'
import type { Application, ApplicationInput } from '../types/application'

function InlineError({ message }: { message: string }) {
  return (
    <p role="alert" className="order-last rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger sm:order-first sm:mr-auto sm:max-w-sm sm:self-center">
      {message}
    </p>
  )
}

type EditorState = { mode: 'closed' } | { mode: 'create' } | { mode: 'edit'; application: Application }
type DeleteTarget = { application: Application; onDeleted?: () => void } | null

function uniqueSorted(values: (string | null)[]): string[] {
  return [...new Set(values.filter((v): v is string => Boolean(v)))].sort((a, b) => a.localeCompare(b))
}

/**
 * Owns the add, edit and delete dialogs so any screen can open them
 * without repeating the dialog code.
 */
export function EditorProvider({ children }: { children: ReactNode }) {
  const { applications, create, update, remove } = useApplications()
  const toast = useToast()
  const formId = useId().replace(/:/g, '')

  const [editor, setEditor] = useState<EditorState>({ mode: 'closed' })
  const [initialValues, setInitialValues] = useState(() => emptyFormValues(todayISO()))
  const [formKey, setFormKey] = useState(0)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  // Errors show inside the open dialog, where they cannot be hidden behind it.
  const [saveError, setSaveError] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null)
  const [deleting, setDeleting] = useState(false)

  const suggestions = useMemo<LocationSuggestions>(
    () => ({
      cities: uniqueSorted(applications.map((a) => a.city)),
      provinces: uniqueSorted(applications.map((a) => a.province_state)),
      countries: uniqueSorted(applications.map((a) => a.country)),
    }),
    [applications],
  )

  const openCreate = useCallback(() => {
    const values = emptyFormValues(todayISO())
    // Start with the country used most recently, since most searches stay in one country.
    const latest = [...applications].sort(byDateAppliedDesc)[0]
    if (latest?.country) values.country = latest.country
    setInitialValues(values)
    setFormKey((k) => k + 1)
    setDirty(false)
    setSaveError(null)
    setEditor({ mode: 'create' })
  }, [applications])

  const openEdit = useCallback((application: Application) => {
    setInitialValues(valuesFromApplication(application))
    setFormKey((k) => k + 1)
    setDirty(false)
    setSaveError(null)
    setEditor({ mode: 'edit', application })
  }, [])

  const confirmDelete = useCallback((application: Application, onDeleted?: () => void) => {
    setDeleteError(null)
    setDeleteTarget({ application, onDeleted })
  }, [])

  const close = () => {
    if (!saving) setEditor({ mode: 'closed' })
  }

  const handleSubmit = async (input: ApplicationInput) => {
    setSaving(true)
    setSaveError(null)
    try {
      if (editor.mode === 'edit') {
        await update(editor.application.id, input)
        toast.success('Changes saved')
      } else {
        await create(input)
        toast.success('Application added', `${input.job_title} at ${input.company_name}`)
      }
      setEditor({ mode: 'closed' })
    } catch (error) {
      setSaveError(friendlyError(error))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await remove(deleteTarget.application.id)
      toast.success('Application deleted', deleteTarget.application.company_name)
      deleteTarget.onDeleted?.()
      setDeleteTarget(null)
    } catch (error) {
      setDeleteError(friendlyError(error))
    } finally {
      setDeleting(false)
    }
  }

  const value = useMemo<EditorContextValue>(
    () => ({ openCreate, openEdit, confirmDelete }),
    [openCreate, openEdit, confirmDelete],
  )

  return (
    <EditorContext.Provider value={value}>
      {children}

      <Dialog
        open={editor.mode !== 'closed'}
        onClose={close}
        dismissible={!saving}
        closeOnBackdrop={!dirty}
        title={editor.mode === 'edit' ? 'Edit application' : 'New application'}
        description={
          editor.mode === 'edit'
            ? `${editor.application.job_title} at ${editor.application.company_name}`
            : 'Fields marked * are required.'
        }
        footer={
          <>
            {saveError && <InlineError message={saveError} />}
            <Button variant="secondary" onClick={close} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form={formId} loading={saving}>
              {editor.mode === 'edit' ? 'Save changes' : 'Add application'}
            </Button>
          </>
        }
      >
        {editor.mode !== 'closed' && (
          <ApplicationForm
            key={formKey}
            formId={formId}
            initialValues={initialValues}
            suggestions={suggestions}
            onSubmit={handleSubmit}
            onDirtyChange={setDirty}
          />
        )}
      </Dialog>

      <Dialog
        size="sm"
        open={deleteTarget !== null}
        onClose={() => !deleting && setDeleteTarget(null)}
        dismissible={!deleting}
        title="Delete this application?"
        description={
          deleteTarget && (
            <>
              <span className="font-medium text-ink">
                {deleteTarget.application.job_title} at {deleteTarget.application.company_name}
              </span>{' '}
              and its status history will be removed from all your devices. This cannot be undone.
            </>
          )
        }
        footer={
          <>
            {deleteError && <InlineError message={deleteError} />}
            <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} loading={deleting}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-2">Tip: if you are no longer pursuing this role, you can set its status to Withdrawn instead and keep the record.</p>
      </Dialog>
    </EditorContext.Provider>
  )
}
