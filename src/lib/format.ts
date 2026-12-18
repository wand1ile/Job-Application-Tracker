import type { Application } from '../types/application'

type Location = Pick<Application, 'city' | 'province_state' | 'country'>

/**
 * Short form: "Johannesburg, Gauteng", or just the country when there is no city.
 * Full form: "Johannesburg, Gauteng, South Africa".
 */
export function formatLocation(app: Location, full = false): string {
  const parts = full ? [app.city, app.province_state, app.country] : app.city ? [app.city, app.province_state] : [app.country]
  return parts.filter(Boolean).join(', ')
}
