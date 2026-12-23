import { supabase } from './supabase'

async function me() {
  const { data } = await supabase.auth.getUser()
  return data.user // null when logged out
}

async function profilesByIds(ids) {
  if (ids.length === 0) return []
  const { data, error } = await supabase.from('profiles').select('*').in('id', ids)
  if (error) throw error
  return data
}

/* ---------- Likes and comment counts for a list of reviews ---------- */

// Map of reviewId -> { likes, liked, comments }
export async function getEngagement(reviewIds) {
  const result = new Map()
  if (reviewIds.length === 0) return result
  const u = await me()

  const [likes, comments] = await Promise.all([
    supabase.from('review_likes').select('review_id, user_id').in('review_id', reviewIds),
    supabase.from('review_comments').select('review_id').in('review_id', reviewIds),
  ])
  if (likes.error) throw likes.error
  if (comments.error) throw comments.error

  for (const id of reviewIds) result.set(id, { likes: 0, liked: false, comments: 0 })
  for (const row of likes.data) {
    const entry = result.get(row.review_id)
    entry.likes += 1
    if (u && row.user_id === u.id) entry.liked = true
  }
  for (const row of comments.data) result.get(row.review_id).comments += 1
  return result
}

export async function likeReview(reviewId) {
  const { error } = await supabase.from('review_likes').insert({ review_id: reviewId })
  if (error && error.code !== '23505') throw error // 23505 = already liked
}

export async function unlikeReview(reviewId) {
  const u = await me()
  const { error } = await supabase.from('review_likes').delete().eq('review_id', reviewId).eq('user_id', u.id)
  if (error) throw error
}

/* ---------- Comments ---------- */

export async function listComments(reviewId) {
  const { data, error } = await supabase
    .from('review_comments')
    .select('id, user_id, body, created_at')
    .eq('review_id', reviewId)
    .order('created_at', { ascending: true })
    .limit(200)
  if (error) throw error
  const people = await profilesByIds([...new Set(data.map((c) => c.user_id))])
  const byId = Object.fromEntries(people.map((p) => [p.id, p]))
  return data.map((c) => ({ ...c, author: byId[c.user_id] }))
}

export async function addComment(reviewId, body) {
  const { data, error } = await supabase
    .from('review_comments')
    .insert({ review_id: reviewId, body: body.trim() })
    .select('id, user_id, body, created_at')
    .single()
  if (error) throw error
  return data
}

export async function deleteComment(commentId) {
  const { data, error } = await supabase.from('review_comments').delete().eq('id', commentId).select('id')
  if (error) throw error
  if (!data?.length) throw new Error('You can only delete your own comments.')
}

/* ---------- Notifications: likes and comments on your reviews ---------- */

const REVIEW_FIELDS = 'reviews!inner(id, user_id, album, title)'

export async function getEngagementNotifications() {
  const u = await me()
  const [likes, comments] = await Promise.all([
    supabase
      .from('review_likes')
      .select(`review_id, user_id, created_at, ${REVIEW_FIELDS}`)
      .eq('reviews.user_id', u.id)
      .neq('user_id', u.id)
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('review_comments')
      .select(`id, review_id, user_id, body, created_at, ${REVIEW_FIELDS}`)
      .eq('reviews.user_id', u.id)
      .neq('user_id', u.id)
      .order('created_at', { ascending: false })
      .limit(50),
  ])
  if (likes.error) throw likes.error
  if (comments.error) throw comments.error
  return { likes: likes.data, comments: comments.data }
}

// How many likes and comments on your reviews are newer than `since`.
export async function getEngagementUnread(since) {
  const u = await me()
  const count = (table) =>
    supabase
      .from(table)
      .select('review_id, reviews!inner(user_id)', { count: 'exact', head: true })
      .eq('reviews.user_id', u.id)
      .neq('user_id', u.id)
      .gt('created_at', since)
  const [likes, comments] = await Promise.all([count('review_likes'), count('review_comments')])
  return (likes.count || 0) + (comments.count || 0)
}