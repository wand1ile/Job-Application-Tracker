import { getSupabase } from '../lib/supabase'
import type { Profile } from '../types/application'

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await getSupabase().from('profiles').select('*').eq('id', userId).maybeSingle()
  if (error) throw error
  return data
}

export async function saveProfileName(userId: string, fullName: string): Promise<Profile> {
  const supabase = getSupabase()
  const full_name = fullName.trim() || null
  const { data, error } = await supabase
    .from('profiles')
    .upsert({ id: userId, full_name }, { onConflict: 'id' })
    .select()
    .single()
  if (error) throw error
  // Keep the sign in record in step so the name is available before the profile loads.
  await supabase.auth.updateUser({ data: { full_name } })
  return data
}
