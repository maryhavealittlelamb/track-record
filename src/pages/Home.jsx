import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import Avatar from '../components/Avatar'
import CoverRow from '../components/CoverRow'
import FollowButton from '../components/FollowButton'
import PopularTags from '../components/PopularTags'
import ReviewRow from '../components/ReviewRow'
import SectionTitle from '../components/SectionTitle'
import { btnPrimary, inputCls } from '../components/ui'
import { useApp } from '../lib/AppContext'
import { useEngagement } from '../lib/useEngagement'
import {
  follow,
  unfollow,
  getDiscover,
  getFeed,
  getMyShelf,
  getPopularAlbums,
  getPopularTags,
  getSuggestions,
  searchProfiles,
} from '../lib/social'

// People you may know: a scrolling row on phones, a list in the side column on desktop.
function Suggestions({ people, followed, onToggle, layout }) {
  if (!people?.length) return null

  if (layout === 'row') {
    return (
      <section aria-label="People you may know">
        <SectionTitle>People you may know</SectionTitle>
        <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
          {people.map(({ profile, reason }) => (
            <li
              key={profile.id}
              className="flex w-48 shrink-0 flex-col items-center rounded-2xl border border-line bg-surface p-4 text-center"
            >
              <Link to={`/u/${profile.username}`} className="flex flex-col items-center">
                <Avatar profile={profile} size={64} />
                <span className="mt-2 max-w-full truncate font-semibold">{profile.username}</span>
              </Link>
              <p className="mt-1 line-clamp-2 min-h-10 text-xs text-muted">{reason}</p>
              <FollowButton following={followed.has(profile.id)} onToggle={() => onToggle(profile.id)} className="mt-2" />
            </li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <section aria-label="People you may know">
      <SectionTitle>People you may know</SectionTitle>
      <ul className="space-y-4">
        {people.slice(0, 6).map(({ profile, reason }) => (
          <li key={profile.id} className="flex items-center gap-3">
            <Link to={`/u/${profile.username}`} className="flex min-w-0 flex-1 items-center gap-3">
              <Avatar profile={profile} size={40} />
              <span className="min-w-0">
                <span className="block truncate font-semibold leading-tight">{profile.username}</span>
                <span className="block truncate text-xs text-muted">{reason}</span>
              </span>
            </Link>
            <FollowButton following={followed.has(profile.id)} onToggle={() => onToggle(profile.id)} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function FindFriends({ q, setQ, found, onSubmit }) {
  return (
    <section aria-label="Find friends">
      <SectionTitle>Find friends</SectionTitle>
      <form onSubmit={onSubmit} className="flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by username"
          aria-label="Find friends by username"
          className={inputCls}
        />
      </form>
      {found && (
        <ul className="mt-3 space-y-1">
          {found.length === 0 && <li className="text-sm text-muted">No one found with that username.</li>}
          {found.map((p) => (
            <li key={p.id}>
              <Link to={`/u/${p.username}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface-2">
                <Avatar profile={p} size={36} />
                <span className="font-semibold">{p.username}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function Home() {
  const { profile } = useApp()
  const navigate = useNavigate()
  const [tab, setTab] = useState('following')
  const [lists, setLists] = useState({ following: null, everyone: null })
  const [popular, setPopular] = useState(null)
  const [suggestions, setSuggestions] = useState(null)
  const [shelf, setShelf] = useState(new Map())
  const [followed, setFollowed] = useState(new Set())
  const [q, setQ] = useState('')
  const [found, setFound] = useState(null)
  const [tags, setTags] = useState([])

  useEffect(() => {
    getFeed()
      .then((items) => setLists((l) => ({ ...l, following: items })))
      .catch(() => setLists((l) => ({ ...l, following: [] })))
    getPopularAlbums()
      .then(setPopular)
      .catch(() => setPopular({ albums: [], recent: true }))
    getPopularTags().then(setTags).catch(() => setTags([]))
    getSuggestions().then(setSuggestions).catch(() => setSuggestions([]))
    getMyShelf().then(setShelf).catch(() => {})
  }, [])

  useEffect(() => {
    if (tab !== 'everyone') return
    getDiscover()
      .then((items) => setLists((l) => ({ ...l, everyone: items })))
      .catch(() => setLists((l) => ({ ...l, everyone: [] })))
  }, [tab])

  // One cover per album from the people you follow.
  const friendCovers = useMemo(() => {
    const seen = new Set()
    const out = []
    for (const r of lists.following || []) {
      const key = String(r.album.id)
      if (seen.has(key)) continue
      seen.add(key)
      out.push({
        key: r.id,
        to: `/r/${r.id}`,
        cover: r.album.cover,
        label: r.album.title,
        rating: r.rating,
        caption: `@${r.author?.username || 'unknown'}`,
      })
      if (out.length >= 12) break
    }
    return out
  }, [lists.following])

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
    setFound(await searchProfiles(q))
  }

  const items = lists[tab]
  const engagement = useEngagement(items)
  const tabCls = (active) =>
    `rounded-full px-5 py-2 text-sm font-semibold transition ${
      active ? 'bg-fg text-bg' : 'border border-line bg-surface hover:bg-surface-2'
    }`
  const name = profile?.display_name || profile?.username

  return (
    <Layout wide>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-black tracking-tight sm:text-6xl">Track Record</h1>
          <p className="mt-2 text-muted">Welcome back, {name}. Here's what people are listening to.</p>
        </div>
        <button type="button" onClick={() => navigate(`/review/${crypto.randomUUID()}`)} className={btnPrimary}>
          Write a review
        </button>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0">
          {friendCovers.length > 0 && (
            <section aria-label="New from friends" className="mb-10">
              <SectionTitle>New from friends</SectionTitle>
              <CoverRow items={friendCovers} />
            </section>
          )}

          {popular?.albums.length > 0 && (
            <section aria-label="Popular albums" className="mb-10">
              <SectionTitle>{popular.recent ? 'Popular this week' : 'Popular on Track Record'}</SectionTitle>
              <CoverRow
                items={popular.albums.map((p) => ({
                  key: String(p.album.id),
                  to: `/album/${p.album.id}`,
                  cover: p.album.cover,
                  label: p.album.title,
                  rating: p.avg,
                  caption: `${p.count} review${p.count === 1 ? '' : 's'}`,
                }))}
              />
            </section>
          )}

          <div className="space-y-10 lg:hidden">
            <PopularTags tags={tags} />
            <FindFriends q={q} setQ={setQ} found={found} onSubmit={handleSearch} />
            <Suggestions people={suggestions} followed={followed} onToggle={toggleFollow} layout="row" />
          </div>

          <section aria-label="Recent reviews" className="mt-10">
            <SectionTitle
              right={
                <div className="flex gap-2" role="tablist" aria-label="Reviews from">
                  <button role="tab" aria-selected={tab === 'following'} onClick={() => setTab('following')} className={tabCls(tab === 'following')}>
                    Following
                  </button>
                  <button role="tab" aria-selected={tab === 'everyone'} onClick={() => setTab('everyone')} className={tabCls(tab === 'everyone')}>
                    Everyone
                  </button>
                </div>
              }
            >
              Recent reviews
            </SectionTitle>

            {items === null && <p className="text-muted">Loading…</p>}

            {items?.length === 0 && tab === 'following' && (
              <div className="rounded-3xl border border-dashed border-line p-10 text-center">
                <p className="font-display text-2xl font-black">Nothing here yet.</p>
                <p className="mt-2 text-muted">Follow a few people and their reviews will appear here.</p>
                <button type="button" onClick={() => setTab('everyone')} className={`${btnPrimary} mt-5`}>
                  See what everyone is reviewing
                </button>
              </div>
            )}
            {items?.length === 0 && tab === 'everyone' && (
              <p className="text-muted">No public reviews from other people yet. Check back soon.</p>
            )}

            <div className="xl:grid xl:grid-cols-2 xl:gap-5 2xl:grid-cols-3">
              {items?.map((r) => (
                <ReviewRow key={r.id} review={r} shelf={shelf} engagement={engagement.get(r.id)} />
              ))}
            </div>
          </section>
        </div>

        <aside className="hidden space-y-10 lg:block">
          <FindFriends q={q} setQ={setQ} found={found} onSubmit={handleSearch} />

          <Suggestions people={suggestions} followed={followed} onToggle={toggleFollow} layout="list" />
        </aside>
      </div>
    </Layout>
  )
}