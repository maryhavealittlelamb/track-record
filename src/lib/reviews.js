import { supabase } from './supabase'

export async function listMyReviews() {
  const { data, error } = await supabase
    .from('reviews')
    .select('id, album, title, rating, mood, is_public, updated_at')
    .order('updated_at', { ascending: false })
  if (error) throw error
  return data
}

// Works for your own reviews and for any public one, thanks to the RLS policies.
export async function getReview(id) {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function saveReview(review) {
  const { error } = await supabase.from('reviews').upsert({
    id: review.id,
    album: review.album,
    title: review.title,
    rating: review.rating,
    mood: review.mood,
    content: review.content,
    is_public: review.is_public,
    updated_at: new Date().toISOString(),
  })
  if (error) throw error
}

export async function deleteReview(id) {
  const { error } = await supabase.from('reviews').delete().eq('id', id)
  if (error) throw error
}

export async function uploadImage(file) {
  const { data: userData } = await supabase.auth.getUser()
  const userId = userData.user.id
  const safeName = file.name.replace(/[^\w.]+/g, '-')
  const path = `${userId}/${crypto.randomUUID()}-${safeName}`

  const { error } = await supabase.storage.from('review-images').upload(path, file)
  if (error) throw error

  return supabase.storage.from('review-images').getPublicUrl(path).data.publicUrl
}

export const publicLink = (id) =>
  `${window.location.origin}${window.location.pathname}#/r/${id}`