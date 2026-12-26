import { supabase } from './supabase'

// Reads the "maintenance mode" switch. If anything goes wrong while checking, the answer is
// "not in maintenance", so a small hiccup can never lock everyone out of the site.
export async function getAppStatus() {
  try {
    const { data, error } = await supabase.from('app_status').select('maintenance, message').eq('id', 1).maybeSingle()
    if (error || !data) return { maintenance: false, message: '' }
    return { maintenance: !!data.maintenance, message: data.message || '' }
  } catch {
    return { maintenance: false, message: '' }
  }
}