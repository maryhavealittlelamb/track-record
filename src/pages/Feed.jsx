import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../components/Layout'
import Avatar from '../components/Avatar'
import FollowButton from '../components/FollowButton'
import { Stars } from '../components/StarRating'
import { btnPrimary, inputCls } from '../components/ui'
import { timeAgo } from '../lib/text'
import {
  follow,
  unfollow,
  getDiscover,
  getFeed,
  getMyShelf,
  getSuggestions,
  searchProfiles,
} from '../lib/social'

function SuggestionCard({ person, following, onToggle }) {
  const { profile, reason } = person
  return (
    <div className="flex w-56 shrink-0 flex-col items-center rounded-2xl border border-line bg-surface p-4 text-center">
      <Link to={`/u/${profile.username}`} className="flex flex-col items-center">
        <Avatar profile={profile} size={72} />
        <span className="mt-3 max-w-full truncate font-semibold">{profile.username}</span>
      </Link>
      <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted">{reason}</p>
      <FollowButton following={following} onToggle={onToggle} className="mt-3" />
    </div>
  )
}

function ReviewItem({ review, shelf }) {
  const mine = shelf.get(String(review.album.id))
  const alsoMine = mine !== undefined
  return (
    <article className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-center gap-3">
        <Link to={`/u/${review.author?.username || ''}`} className="flex items-center gap-3">
          <Avatar profile={review.author} size={36} />
          <span className="font-semibold">{review.author?.username || 'unknown'}</span>
        </Link>
        <span className="text-sm text-muted">{timeAgo(review.updated_at)}</span>
        {!review.is_public && (
          <span className="ml-auto rounded-full border border-line px-2 py-0.5 text-xs text-muted">Friends</span>
        )}
      </div>

      <Link to={`/r/${review.id}`} className="mt-3 flex gap-4">
        <img src={review.album.cover} alt="" className="h-28 w-28 shrink-0 rounded-lg shadow" />
        <div className="min-w-0">
          <p className="font-display text-xl font-black leading-tight">{review.title || review.album.title}</p>
          <p className="text-sm text-muted">
            {review.album.title} by {review.album.artist}
          </p>
          <Stars value={review.rating} className="mt-1 block text-lg" />
          {review.mood && <p className="mt-1 text-sm text-muted">Feeling {review.mood.toLowerCase()}</p>}
        </div>
      </Link>

      {alsoMine && (
        <p className="mt-3 rounded-xl bg-accent-soft px-3 py-2 text-sm">
          You reviewed this album too
          {mine > 0 && review.rating > 0 && `. You gave it ${mine}★, they gave it ${review.rating}★.`}
        </p>
      )}
    </article>
  )
}

export default function Feed() {
  const [tab, setTab] = useState('following')
  const [lists, setLists] = useState({ following: null, discover: null })
  const [suggestions, setSuggestions] = useState(null)
  const [shelf, setShelf] = useState(new Map())
  const [followed, setFollowed] = useState(new Set())
  const [q, setQ] = useState('')
  const [people, setPeople] = useState(null)

  useEffect(() => {
    getSuggestions().then(setSuggestions).catch(() => setSuggestions([]))
    getMyShelf().then(setShelf).catch(() => {})
  }, [])

  useEffect(() => {
    const load = tab === 'following' ? getFeed : getDiscover
    load()
      .then((items) => setLists((l) => ({ ...l, [tab]: items })))
      .catch(() => setLists((l) => ({ ...l, [tab]: [] })))
  }, [tab])

  async function toggleFollow(id) {
    const was = followed.has(id)
    const next = new Set(followed)
    if (was) next.delete(id)
    else next.add(id)
    setFollowed(next)
    try {
      if (was) await unfollow(id)
      else await follow(id)
    } catch {
      setFollowed(followed)
    }
  }

  async function handleSearch(e) {
    e.preventDefault()
    setPeople(await searchProfiles(q))
  }

  const items = lists[tab]
  const tabCls = (active) =>
    `rounded-full px-5 py-2 text-sm font-semibold transition ${
      active ? 'bg-fg text-bg' : 'border border-line bg-surface hover:bg-surface-2'
    }`

  return (
    <Layout>
      <h1 className="font-display text-4xl font-black tracking-tight">Feed</h1>

      <form onSubmit={handleSearch} className="mt-6 flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Find friends by username"
          aria-label="Find friends by username"
          className={inputCls}
        />
        <button className={btnPrimary}>Search</button>
      </form>

      {people && (
        <div className="mt-3 rounded-2xl border border-line bg-surface p-2">
          {people.length === 0 && <p className="p-3 text-sm text-muted">No one found with that username.</p>}
          {people.map((p) => (
            <Link key={p.id} to={`/u/${p.username}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface-2">
              <Avatar profile={p} size={40} />
              <span>
                <span className="block font-semibold leading-tight">{p.username}</span>
                {p.display_name && <span className="block text-sm text-muted">{p.display_name}</span>}
              </span>
            </Link>
          ))}
        </div>
      )}

      {suggestions?.length > 0 && (
        <section className="mt-10" aria-labelledby="suggested-heading">
          <h2 id="suggested-heading" className="font-display text-2xl font-black">
            People you may know
          </h2>
          <p className="text-sm text-muted">Based on albums you've both reviewed and who your friends follow.</p>
          <div className="-mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
            {suggestions.map((s) => (
              <SuggestionCard
                key={s.profile.id}
                person={s}
                following={followed.has(s.profile.id)}
                onToggle={() => toggleFollow(s.profile.id)}
              />
            ))}
          </div>
        </section>
      )}

      <div className="mt-10 flex gap-2" role="tablist" aria-label="Feed">
        <button role="tab" aria-selected={tab === 'following'} onClick={() => setTab('following')} className={tabCls(tab === 'following')}>
          Following
        </button>
        <button role="tab" aria-selected={tab === 'discover'} onClick={() => setTab('discover')} className={tabCls(tab === 'discover')}>
          Discover
        </button>
      </div>

      <div className="mt-5 space-y-4">
        {items === null && <p className="text-muted">Loading…</p>}

        {items?.length === 0 && tab === 'following' && (
          <div className="rounded-3xl border border-dashed border-line p-10 text-center">
            <p className="font-display text-2xl font-black">Nothing here yet.</p>
            <p className="mt-2 text-muted">Follow a few people and their reviews will appear here.</p>
            <button type="button" onClick={() => setTab('discover')} className={`${btnPrimary} mt-5`}>
              Browse Discover
            </button>
          </div>
        )}
        {items?.length === 0 && tab === 'discover' && (
          <p className="text-muted">No public reviews from other people yet. Check back soon.</p>
        )}

        {items?.map((r) => (
          <ReviewItem key={r.id} review={r} shelf={shelf} />
        ))}
      </div>
    </Layout>
  )
}
