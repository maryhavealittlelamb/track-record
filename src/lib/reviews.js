import { supabase } from './supabase'

export async function listMyReviews() {
  const { data, error } = await supabase
    .from('reviews')
    .select('id, album, title, rating, mood, is_public, friends_only, theme, frame, updated_at')
    .order('updated_at', { ascending: false })
  if (error) throw error
  return data
}

// Works for your own reviews and for any review shared with you, thanks to the RLS policies.
// It must return every column: the editor and the public page need the text, theme and author.
export async function getReview(id) {
  const { data, error } = await supabase.from('reviews').select('*').eq('id', id).maybeSingle()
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
    friends_only: review.friends_only,
    theme: review.theme,
    font: review.font,
    frame: review.frame,
    banner: review.banner,
    updated_at: new Date().toISOString(),
  })
  if (error) throw error
}

export async function deleteReview(id) {
  const { error } = await supabase.from('reviews').delete().eq('id', id)
  if (error) throw error
}

export const publicLink = (id) => `${window.location.origin}${window.location.pathname}#/r/${id}`
