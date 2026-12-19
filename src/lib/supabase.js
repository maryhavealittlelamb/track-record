import { createClient } from '@supabase/supabase-js'

// Works with either variable name, so an older .env keeps working.
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, key)
