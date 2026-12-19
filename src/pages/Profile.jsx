import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Nav from '../components/Nav'
import {
  getProfileByUsername,
  listPublicReviews,
  followCounts,
  isFollowing,
  follow,
  unfollow,
} from '../lib/social'

export default function Profile({ session }) {
  const { username } = useParams()
  const [state, setState] = useState({ loading: true })
  const myId = session?.user.id

  useEffect(() => {
    setState({ loading: true })
    getProfileByUsername(username)
      .then(async (profile) => {
        if (!profile) return setState({ loading: false, profile: null })
        const [reviews, counts, following] = await Promise.all([
          listPublicReviews(profile.id),
          followCounts(profile.id),
          myId ? isFollowing(profile.id) : false,
        ])
        setState({ loading: false, profile, reviews, counts, following })
      })
      .catch(() => setState({ loading: false, profile: null }))
  }, [username, myId])

  async function toggleFollow() {
    const { profile, following, counts } = state
    // Update the screen first, then sync with the database.
    setState({
      ...state,
      following: !following,
      counts: { ...counts, followers: counts.followers + (following ? -1 : 1) },
    })
    try {
      following ? await unfollow(profile.id) : await follow(profile.id)
    } catch {
      setState(state)
    }
  }

  if (state.loading) return <p className="p-6 text-neutral-500">Loading...</p>
  if (!state.profile) return <p className="p-6 text-neutral-500">No one with that username.</p>

  const { profile, reviews, counts, following } = state
  const isMe = myId === profile.id

  return (
    <div className="mx-auto max-w-3xl p-6">
      {session ? <Nav /> : <Link to="/login" className="mb-6 block text-sm text-neutral-500">Sign in to Track Record</Link>}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{profile.display_name || `@${profile.username}`}</h1>
          <p className="text-neutral-500">@{profile.username}</p>
          <p className="mt-1 text-sm text-neutral-500">
            {counts.followers} followers · {counts.following} following
          </p>
        </div>
        {session && !isMe && (
          <button
            onClick={toggleFollow}
            className={`rounded-lg px-5 py-2 text-sm ${following ? 'border' : 'bg-neutral-900 text-white'}`}
          >
            {following ? 'Following' : 'Follow'}
          </button>
        )}
      </div>

      <h2 className="mb-4 mt-8 text-xl font-bold">Public reviews</h2>
      {reviews.length === 0 && <p className="text-neutral-500">No public reviews yet.</p>}
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
        {reviews.map((r) => (
          <Link key={r.id} to={`/r/${r.id}`}>
            <img src={r.album.cover} alt={r.album.title} className="aspect-square w-full rounded-lg shadow" />
            <p className="mt-2 font-semibold leading-tight">{r.title || r.album.title}</p>
            <p className="text-sm text-neutral-500">{r.album.artist}</p>
            <p className="text-amber-400">{'★'.repeat(r.rating)}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}