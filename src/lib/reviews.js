import { supabase } from './supabase'

export async function listMyReviews() {
  const { data, error } = await supabase
    .from('reviews')
    .select('id, album, title, rating, mood, is_public, friends_only, updated_at')
    .order('updated_at', { ascending: false })
  if (error) throw error
  return data
}

// Works for your own reviews and for any public one, thanks to the RLS policies.
export async function getReview(id) {
  const { data, error } = await supabase
    .from('reviews')
    .select('id, album, title, rating, mood, is_public, friends_only, updated_at')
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
    friends_only: review.friends_only,
    theme: review.theme,
    font: review.font,
    banner: review.banner,
    updated_at: new Date().toISOString(),
  })
  if (error) throw error
}

export async function deleteReview(id) {
  const { error } = await supabase.from('reviews').delete().eq('id', id)
  if (error) throw error
}

async function compress(file, maxSize = 1600) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') {
    return file
  }
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff' // keeps transparent PNGs from turning black
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })
}

export async function uploadImage(original) {
  const file = await compress(original)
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