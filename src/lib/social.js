import { supabase } from './supabase'

async function me() {
  const { data } = await supabase.auth.getUser()
  return data.user
}

export async function getMyProfile() {
  const u = await me()
  const { data, error } = await supabase.from('profiles').select('*').eq('id', u.id).maybeSingle()
  if (error) throw error
  return data
}

export async function createProfile(username, displayName) {
  const u = await me()
  const { error } = await supabase
    .from('profiles')
    .insert({ id: u.id, username: username.toLowerCase(), display_name: displayName })
  if (error) throw error
}

export async function getProfileByUsername(username) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username.toLowerCase())
    .maybeSingle()
  if (error) throw error
  return data
}

export async function getProfileById(id) {
  const { data } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle()
  return data
}

export async function searchProfiles(q) {
  const clean = q.toLowerCase().replace(/[^a-z0-9_]/g, '')
  if (!clean) return []
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .ilike('username', `${clean}%`)
    .limit(10)
  if (error) throw error
  return data
}

export async function isFollowing(userId) {
  const u = await me()
  const { data } = await supabase
    .from('follows')
    .select('following_id')
    .eq('follower_id', u.id)
    .eq('following_id', userId)
    .maybeSingle()
  return !!data
}

export async function follow(userId) {
  const { error } = await supabase.from('follows').insert({ following_id: userId })
  if (error) throw error
}

export async function unfollow(userId) {
  const u = await me()
  const { error } = await supabase
    .from('follows')
    .delete()
    .eq('follower_id', u.id)
    .eq('following_id', userId)
  if (error) throw error
}

export async function followCounts(userId) {
  const count = (col) =>
    supabase.from('follows').select('*', { count: 'exact', head: true }).eq(col, userId)
  const [followers, following] = await Promise.all([count('following_id'), count('follower_id')])
  return { followers: followers.count || 0, following: following.count || 0 }
}

export async function listPublicReviews(userId) {
  const { data, error } = await supabase
    .from('reviews')
    .select('id, album, title, rating, mood, updated_at')
    .eq('user_id', userId)
    .eq('is_public', true)
    .order('updated_at', { ascending: false })
  if (error) throw error
  return data
}

// Public reviews from the people you follow, newest first.
export async function getFeed() {
  const u = await me()
  const { data: rows, error } = await supabase
    .from('follows')
    .select('following_id')
    .eq('follower_id', u.id)
  if (error) throw error

  const ids = rows.map((r) => r.following_id)
  if (ids.length === 0) return []

  const [reviews, profiles] = await Promise.all([
    supabase
      .from('reviews')
      .select('id, user_id, album, title, rating, mood, updated_at')
      .in('user_id', ids)
      // before: .eq('is_public', true)
      .or('is_public.eq.true,friends_only.eq.true')
      .order('updated_at', { ascending: false })
      .limit(50),
    supabase.from('profiles').select('id, username, display_name').in('id', ids),
  ])
  if (reviews.error) throw reviews.error

  const byId = Object.fromEntries((profiles.data || []).map((p) => [p.id, p]))
  return reviews.data.map((r) => ({ ...r, author: byId[r.user_id] }))
}