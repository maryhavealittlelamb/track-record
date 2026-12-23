import { supabase } from './supabase'
import { getEngagementNotifications, getEngagementUnread } from './engagement'

async function me() {
  const { data } = await supabase.auth.getUser()
  return data.user
}

/* ---------- Profiles ---------- */

export async function getMyProfile() {
  const u = await me()
  const { data, error } = await supabase.from('profiles').select('*').eq('id', u.id).maybeSingle()
  if (error) throw error
  return data
}

export async function createProfile({ username, displayName = '', avatarUrl = '' }) {
  const u = await me()
  const { error } = await supabase.from('profiles').insert({
    id: u.id,
    username: username.toLowerCase(),
    display_name: displayName,
    avatar_url: avatarUrl,
  })
  if (error) throw error
}

export async function updateProfile({ displayName, bio, avatarUrl }) {
  const u = await me()
  const { error } = await supabase
    .from('profiles')
    .update({ display_name: displayName, bio, avatar_url: avatarUrl })
    .eq('id', u.id)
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

async function profilesByIds(ids) {
  if (ids.length === 0) return []
  const { data, error } = await supabase.from('profiles').select('*').in('id', ids)
  if (error) throw error
  return data
}

/* ---------- Following ---------- */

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

export async function getMyFollowingIds() {
  const u = await me()
  const { data, error } = await supabase.from('follows').select('following_id').eq('follower_id', u.id)
  if (error) throw error
  return new Set(data.map((r) => r.following_id))
}

export async function followCounts(userId) {
  const count = (col) =>
    supabase.from('follows').select('*', { count: 'exact', head: true }).eq(col, userId)
  const [followers, following] = await Promise.all([count('following_id'), count('follower_id')])
  return { followers: followers.count || 0, following: following.count || 0 }
}

// Profiles in the same order as the follow rows (newest first).
async function peopleFrom(rows, key) {
  const profiles = await profilesByIds(rows.map((r) => r[key]))
  const byId = Object.fromEntries(profiles.map((p) => [p.id, p]))
  return rows.map((r) => byId[r[key]]).filter(Boolean)
}

export async function listFollowers(userId) {
  const { data, error } = await supabase
    .from('follows')
    .select('follower_id')
    .eq('following_id', userId)
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) throw error
  return peopleFrom(data, 'follower_id')
}

export async function listFollowing(userId) {
  const { data, error } = await supabase
    .from('follows')
    .select('following_id')
    .eq('follower_id', userId)
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) throw error
  return peopleFrom(data, 'following_id')
}

/* ---------- Reviews on profiles and in feeds ---------- */

const CARD_COLUMNS = 'id, user_id, album, title, rating, mood, is_public, friends_only, theme, frame, updated_at'

// What someone's profile shows. Row Level Security decides which of these you may see:
// everyone sees public ones, mutual followers also see friends-only ones, and you see all of yours.
export async function listProfileReviews(userId, isMe) {
  let query = supabase.from('reviews').select(CARD_COLUMNS).eq('user_id', userId)
  if (!isMe) query = query.or('is_public.eq.true,friends_only.eq.true')
  const { data, error } = await query.order('updated_at', { ascending: false })
  if (error) throw error
  return data
}

const FEED_COLUMNS = `${CARD_COLUMNS}, content`

async function withAuthors(reviews) {
  const ids = [...new Set(reviews.map((r) => r.user_id))]
  const profiles = await profilesByIds(ids)
  const byId = Object.fromEntries(profiles.map((p) => [p.id, p]))
  return reviews.map((r) => ({ ...r, author: byId[r.user_id] }))
}

// Reviews from the people you follow, newest first.
export async function getFeed() {
  const following = [...(await getMyFollowingIds())]
  if (following.length === 0) return []
  const { data, error } = await supabase
    .from('reviews')
    .select(FEED_COLUMNS)
    .in('user_id', following)
    .or('is_public.eq.true,friends_only.eq.true')
    .order('updated_at', { ascending: false })
    .limit(50)
  if (error) throw error
  return withAuthors(data)
}

// Public reviews from everyone else, newest first.
export async function getDiscover() {
  const u = await me()
  const { data, error } = await supabase
    .from('reviews')
    .select(FEED_COLUMNS)
    .eq('is_public', true)
    .neq('user_id', u.id)
    .order('updated_at', { ascending: false })
    .limit(30)
  if (error) throw error
  return withAuthors(data)
}

// Your own albums and ratings, keyed by album id, to spot matches in other people's reviews.
export async function getMyShelf() {
  const u = await me()
  const { data, error } = await supabase.from('reviews').select('album, rating').eq('user_id', u.id)
  if (error) throw error
  return new Map(data.map((r) => [String(r.album.id), r.rating]))
}

/* ---------- People you may know ---------- */

// Scores people you don't follow yet:
//   rated an album you reviewed, within one star of you: 5 points
//   reviewed an album you also reviewed: 3 points
//   followed by someone you follow: 2 points each
// If that finds too few people, newer members fill the list.
export async function getSuggestions(limit = 8) {
  const u = await me()
  const following = await getMyFollowingIds()
  const skip = new Set([u.id, ...following])
  const found = new Map() // userId -> { score, reasons, via }

  const entry = (id) => {
    if (!found.has(id)) found.set(id, { score: 0, reasons: [], via: 0 })
    return found.get(id)
  }

  const shelf = await getMyShelf()
  if (shelf.size > 0) {
    const { data: others } = await supabase
      .from('reviews')
      .select('user_id, album, rating')
      .in('album->>id', [...shelf.keys()])
      .eq('is_public', true)
      .neq('user_id', u.id)
      .limit(300)
    for (const r of others || []) {
      if (skip.has(r.user_id)) continue
      const mine = shelf.get(String(r.album.id))
      const close = mine > 0 && r.rating > 0 && Math.abs(mine - r.rating) <= 1
      const e = entry(r.user_id)
      e.score += close ? 5 : 3
      e.reasons.push(close ? `Rated ${r.album.title} like you` : `Also reviewed ${r.album.title}`)
    }
  }

  if (following.size > 0) {
    const { data: second } = await supabase
      .from('follows')
      .select('following_id')
      .in('follower_id', [...following])
      .limit(500)
    for (const r of second || []) {
      if (skip.has(r.following_id)) continue
      const e = entry(r.following_id)
      e.score += 2
      e.via += 1
    }
  }

  const ranked = [...found.entries()].sort((a, b) => b[1].score - a[1].score).slice(0, limit)
  const profiles = await profilesByIds(ranked.map(([id]) => id))
  const byId = Object.fromEntries(profiles.map((p) => [p.id, p]))

  const suggestions = ranked
    .filter(([id]) => byId[id])
    .map(([id, e]) => ({
      profile: byId[id],
      reason:
        e.reasons[0] ||
        (e.via > 1 ? `Followed by ${e.via} people you follow` : 'Followed by someone you follow'),
    }))

  if (suggestions.length < limit) {
    const have = new Set(suggestions.map((s) => s.profile.id))
    const { data: recent } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(30)
    for (const p of recent || []) {
      if (suggestions.length >= limit) break
      if (skip.has(p.id) || have.has(p.id)) continue
      suggestions.push({ profile: p, reason: 'New on Track Record' })
    }
  }

  return suggestions
}

/* ---------- Popular albums ---------- */

// Albums with the most public reviews lately. With a small community, a quiet week
// falls back to all-time so the row is never empty.
export async function getPopularAlbums({ days = 7, limit = 12 } = {}) {
  const pull = async (sinceIso) => {
    let query = supabase
      .from('reviews')
      .select('id, album, rating, created_at')
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .limit(500)
    if (sinceIso) query = query.gte('created_at', sinceIso)
    const { data, error } = await query
    if (error) throw error
    return data
  }

  const group = (rows) => {
    const byAlbum = new Map()
    for (const r of rows) {
      const key = String(r.album.id)
      const entry = byAlbum.get(key) || { album: r.album, count: 0, rated: 0, total: 0, reviewId: r.id }
      entry.count += 1
      if (r.rating > 0) {
        entry.rated += 1
        entry.total += r.rating
      }
      byAlbum.set(key, entry)
    }
    return [...byAlbum.values()].map((e) => ({
      album: e.album,
      count: e.count,
      avg: e.rated ? e.total / e.rated : 0,
      reviewId: e.reviewId, // newest review of this album
    }))
  }

  const rank = (list) => list.sort((a, b) => b.count - a.count || b.avg - a.avg).slice(0, limit)

  const recent = group(await pull(new Date(Date.now() - days * 86400000).toISOString()))
  if (recent.length >= 6) return { albums: rank(recent), recent: true }
  return { albums: rank(group(await pull(null))), recent: false }
}

/* ---------- Album pages and tags ---------- */

// Every review of one album that you are allowed to see.
export async function getAlbumReviews(albumId) {
  const { data, error } = await supabase
    .from('reviews')
    .select(FEED_COLUMNS)
    .eq('album->>id', String(albumId))
    .order('updated_at', { ascending: false })
    .limit(100)
  if (error) throw error
  return withAuthors(data)
}

// Reviews that carry a tag (public ones, plus friends-only ones you can see).
export async function getTagReviews(tag) {
  const { data, error } = await supabase
    .from('reviews')
    .select(FEED_COLUMNS)
    .contains('tags', [tag])
    .or('is_public.eq.true,friends_only.eq.true')
    .order('updated_at', { ascending: false })
    .limit(60)
  if (error) throw error
  return withAuthors(data)
}

// The most used tags on recent public reviews.
export async function getPopularTags(limit = 12) {
  const { data, error } = await supabase
    .from('reviews')
    .select('tags')
    .eq('is_public', true)
    .order('created_at', { ascending: false })
    .limit(300)
  if (error) throw error
  const counts = new Map()
  for (const row of data) {
    for (const tag of row.tags || []) counts.set(tag, (counts.get(tag) || 0) + 1)
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tag, count]) => ({ tag, count }))
}

/* ---------- Friends and notifications ---------- */
// Following is instant. A "friend" is a follower you have accepted; only friends can read
// your friends-only reviews. Notifications come straight from the follows table.

export const NOTIFICATIONS_SEEN = 'track-record:notifications-seen'

// Which of your followers you have accepted as friends.
export async function getFriendApprovals() {
  const u = await me()
  const { data, error } = await supabase
    .from('follows')
    .select('follower_id')
    .eq('following_id', u.id)
    .eq('approved', true)
  if (error) throw error
  return new Set(data.map((r) => r.follower_id))
}

// Accept (or remove) one of your followers as a friend.
export async function setFriend(followerId, approved) {
  const u = await me()
  const { error } = await supabase
    .from('follows')
    .update({ approved, approved_at: approved ? new Date().toISOString() : null })
    .eq('follower_id', followerId)
    .eq('following_id', u.id)
  if (error) throw error
}

// How you and one other person are connected.
export async function getRelationship(otherId) {
  const u = await me()
  const { data, error } = await supabase
    .from('follows')
    .select('follower_id, following_id, approved')
    .or(
      `and(follower_id.eq.${u.id},following_id.eq.${otherId}),and(follower_id.eq.${otherId},following_id.eq.${u.id})`,
    )
  if (error) throw error
  const mine = data.find((r) => r.follower_id === u.id)
  const theirs = data.find((r) => r.follower_id === otherId)
  return {
    following: !!mine, // you follow them
    theyAcceptedMe: !!mine?.approved, // they accepted you as a friend
    followsMe: !!theirs, // they follow you
    iAcceptedThem: !!theirs?.approved, // you accepted them as a friend
  }
}

// New followers, people who accepted you, and new likes and comments, since you last opened notifications.
export async function getUnreadCount() {
  const u = await me()
  const { data: p } = await supabase.from('profiles').select('notifications_seen_at').eq('id', u.id).maybeSingle()
  const since = p?.notifications_seen_at || new Date(0).toISOString()
  const [newFollowers, newAccepts, engagement] = await Promise.all([
    supabase.from('follows').select('*', { count: 'exact', head: true }).eq('following_id', u.id).gt('created_at', since),
    supabase.from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', u.id).gt('approved_at', since),
    getEngagementUnread(since).catch(() => 0),
  ])
  return (newFollowers.count || 0) + (newAccepts.count || 0) + engagement
}

export async function getNotifications() {
  const u = await me()
  const [prof, followers, accepted, following, engagement] = await Promise.all([
    supabase.from('profiles').select('notifications_seen_at').eq('id', u.id).maybeSingle(),
    supabase
      .from('follows')
      .select('follower_id, created_at, approved')
      .eq('following_id', u.id)
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('follows')
      .select('following_id, approved_at')
      .eq('follower_id', u.id)
      .eq('approved', true)
      .not('approved_at', 'is', null)
      .order('approved_at', { ascending: false })
      .limit(50),
    getMyFollowingIds(),
    getEngagementNotifications().catch(() => ({ likes: [], comments: [] })),
  ])
  if (followers.error) throw followers.error
  if (accepted.error) throw accepted.error

  const ids = [
    ...new Set([
      ...followers.data.map((r) => r.follower_id),
      ...accepted.data.map((r) => r.following_id),
      ...engagement.likes.map((r) => r.user_id),
      ...engagement.comments.map((r) => r.user_id),
    ]),
  ]
  const people = await profilesByIds(ids)
  const byId = Object.fromEntries(people.map((p) => [p.id, p]))

  const items = [
    ...followers.data.map((r) => ({
      key: `follow-${r.follower_id}`,
      type: 'follow',
      at: r.created_at,
      person: byId[r.follower_id],
      accepted: r.approved,
    })),
    ...accepted.data.map((r) => ({
      key: `accepted-${r.following_id}`,
      type: 'accepted',
      at: r.approved_at,
      person: byId[r.following_id],
    })),
    ...engagement.likes.map((r) => ({
      key: `like-${r.review_id}-${r.user_id}`,
      type: 'like',
      at: r.created_at,
      person: byId[r.user_id],
      review: r.reviews,
    })),
    ...engagement.comments.map((r) => ({
      key: `comment-${r.id}`,
      type: 'comment',
      at: r.created_at,
      person: byId[r.user_id],
      review: r.reviews,
      body: r.body,
    })),
  ]
    .filter((i) => i.person)
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 80)

  return { items, seenAt: prof.data?.notifications_seen_at || null, following }
}

export async function markNotificationsSeen() {
  const u = await me()
  const { error } = await supabase
    .from('profiles')
    .update({ notifications_seen_at: new Date().toISOString() })
    .eq('id', u.id)
  if (error) throw error
}