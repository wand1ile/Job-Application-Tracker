import { describe, expect, it } from 'vitest'
import { applicationsToCsv } from './csv'
import { isSecretKey, readSupabaseConfig } from './config'
import { makeApplication } from './test-utils'
import {
  emptyFormValues,
  normalizeUrl,
  toApplicationInput,
  validateApplication,
  validatePassword,
  type ApplicationFormValues,
} from './validation'

const TODAY = '2026-12-18'

const valid: ApplicationFormValues = {
  ...emptyFormValues(TODAY),
  company_name: '  Standard Bank ',
  job_title: 'Graduate Developer',
  employment_arrangement: 'hybrid',
  city: 'Johannesburg',
  province_state: 'Gauteng',
  country: 'South Africa',
  source: 'linkedin',
}

describe('validateApplication', () => {
  it('accepts a complete application', () => {
    expect(validateApplication(valid, TODAY)).toEqual({})
  })

  it('requires the core fields', () => {
    const errors = validateApplication(emptyFormValues(TODAY), TODAY)
    expect(Object.keys(errors).sort()).toEqual(
      ['city', 'company_name', 'country', 'employment_arrangement', 'job_title', 'province_state', 'source'].sort(),
    )
  })

  it('only requires country for remote roles', () => {
    const errors = validateApplication({ ...valid, employment_arrangement: 'remote', city: '', province_state: '' }, TODAY)
    expect(errors).toEqual({})
  })

  it('rejects future application dates', () => {
    expect(validateApplication({ ...valid, date_applied: '2026-12-19' }, TODAY).date_applied).toBeDefined()
    expect(validateApplication({ ...valid, date_applied: '2026-02-30' }, TODAY).date_applied).toBeDefined()
  })

  it('checks optional contact details only when filled in', () => {
    expect(validateApplication({ ...valid, contact_email: 'nope' }, TODAY).contact_email).toBeDefined()
    expect(validateApplication({ ...valid, contact_linkedin_url: 'twitter.com/someone' }, TODAY).contact_linkedin_url).toBeDefined()
    expect(validateApplication({ ...valid, contact_linkedin_url: 'linkedin.com/in/someone' }, TODAY)).toEqual({})
    expect(validateApplication({ ...valid, job_posting_url: 'not a link' }, TODAY).job_posting_url).toBeDefined()
  })
})

describe('toApplicationInput', () => {
  it('trims text, normalises links and turns blanks into nulls', () => {
    const input = toApplicationInput({ ...valid, contact_linkedin_url: 'linkedin.com/in/x', contact_email: ' HR@Bank.co.za ' })
    expect(input.company_name).toBe('Standard Bank')
    expect(input.contact_linkedin_url).toBe('https://linkedin.com/in/x')
    expect(input.contact_email).toBe('hr@bank.co.za')
    expect(input.notes).toBeNull()
    expect(input.interview_at).toBeNull()
  })

  it('keeps links that already have a scheme', () => {
    expect(normalizeUrl('http://example.com')).toBe('http://example.com')
  })
})

describe('validatePassword', () => {
  it('requires length and a mix of letters and numbers', () => {
    expect(validatePassword('short1')).not.toBeNull()
    expect(validatePassword('longpassword')).not.toBeNull()
    expect(validatePassword('longpassword1')).toBeNull()
  })
})

describe('Supabase configuration', () => {
  const serviceJwt = `x.${btoa(JSON.stringify({ role: 'service_role' }))}.y`
  const anonJwt = `x.${btoa(JSON.stringify({ role: 'anon' }))}.y`

  it('refuses secret keys so they can never reach the browser', () => {
    expect(isSecretKey('sb_secret_abc')).toBe(true)
    expect(isSecretKey(serviceJwt)).toBe(true)
    expect(isSecretKey(anonJwt)).toBe(false)
    expect(readSupabaseConfig({ VITE_SUPABASE_URL: 'https://x.supabase.co', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_abc' })).toEqual({
      ok: false,
      reason: 'secret_key',
    })
  })

  it('reports missing values and accepts the older anon key name', () => {
    expect(readSupabaseConfig({})).toEqual({ ok: false, reason: 'missing' })
    expect(readSupabaseConfig({ VITE_SUPABASE_URL: 'https://x.supabase.co/', VITE_SUPABASE_ANON_KEY: anonJwt })).toEqual({
      ok: true,
      url: 'https://x.supabase.co',
      key: anonJwt,
    })
  })
})

describe('applicationsToCsv', () => {
  it('escapes commas, quotes and formula like text', () => {
    const csv = applicationsToCsv([makeApplication({ company_name: 'Smith, Jones & "Co"', notes: '=SUM(A1)' })])
    expect(csv).toContain('"Smith, Jones & ""Co"""')
    expect(csv).toContain("'=SUM(A1)")
  })
})
