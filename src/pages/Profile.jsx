import { useCallback, useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Layout from '../components/Layout'
import Avatar from '../components/Avatar'
import FollowButton from '../components/FollowButton'
import PeopleModal from '../components/PeopleModal'
import Splash from '../components/Splash'
import { Stars } from '../components/StarRating'
import { btnSecondary } from '../components/ui'
import { useApp } from '../lib/AppContext'
import {
  getProfileByUsername,
  listProfileReviews,
  followCounts,
  isFollowing,
  follow,
  unfollow,
  listFollowers,
  listFollowing,
} from '../lib/social'

// Remounts when the username or the signed-in user changes, so the page always starts fresh.
export default function Profile() {
  const { username } = useParams()
  const { session } = useApp()
  return <ProfileView key={`${username}:${session?.user.id}`} username={username} />
}

function ProfileView({ username }) {
  const { session } = useApp()
  const myId = session?.user.id
  const [state, setState] = useState({ loading: true })
  const [modal, setModal] = useState(null) // 'followers' | 'following' | null

  useEffect(() => {
    let cancelled = false
    getProfileByUsername(username)
      .then(async (profile) => {
        if (!profile) return { loading: false, profile: null }
        const isMe = myId === profile.id
        const [reviews, counts, following] = await Promise.all([
          listProfileReviews(profile.id, isMe),
          followCounts(profile.id),
          myId && !isMe ? isFollowing(profile.id) : false,
        ])
        return { loading: false, profile, reviews, counts, following }
      })
      .catch(() => ({ loading: false, profile: null }))
      .then((next) => !cancelled && setState(next))
    return () => {
      cancelled = true
    }
  }, [username, myId])

  const profileId = state.profile?.id
  const loadFollowers = useCallback(() => listFollowers(profileId), [profileId])
  const loadFollowing = useCallback(() => listFollowing(profileId), [profileId])

  async function toggleFollow() {
    const before = state
    const { profile, following, counts } = state
    setState({
      ...state,
      following: !following,
      counts: { ...counts, followers: counts.followers + (following ? -1 : 1) },
    })
    try {
      if (following) await unfollow(profile.id)
      else await follow(profile.id)
    } catch {
      setState(before)
    }
  }

  if (state.loading) return <Splash label="Opening profile" />

  if (!state.profile) {
    return (
      <Layout>
        <div className="rounded-3xl border border-dashed border-line p-10 text-center">
          <p className="font-display text-2xl font-black">No one goes by @{username}.</p>
          <p className="mt-2 text-muted">Check the spelling, or find people from the Feed.</p>
        </div>
      </Layout>
    )
  }

  const { profile, reviews, counts, following } = state
  const isMe = myId === profile.id
  const stat = 'rounded-xl px-2 py-1 text-left transition hover:bg-surface-2'

  return (
    <Layout wide>
      <section className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10">
        <Avatar profile={profile} size={128} className="self-start" />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-black tracking-tight">{profile.username}</h1>
            {isMe && (
              <Link to="/settings/profile" className={`${btnSecondary} px-4 py-2`}>
                Edit profile
              </Link>
            )}
            {session && !isMe && <FollowButton following={following} onToggle={toggleFollow} />}
            {!session && (
              <Link to="/login" className={`${btnSecondary} px-4 py-2`}>
                Log in to follow
              </Link>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
            <p className={stat}>
              <span className="font-bold">{reviews.length}</span> <span className="text-muted">reviews</span>
            </p>
            <button type="button" onClick={() => setModal('followers')} className={stat}>
              <span className="font-bold">{counts.followers}</span>{' '}
              <span className="text-muted">followers</span>
            </button>
            <button type="button" onClick={() => setModal('following')} className={stat}>
              <span className="font-bold">{counts.following}</span>{' '}
              <span className="text-muted">following</span>
            </button>
          </div>

          {profile.display_name && <p className="mt-3 font-semibold">{profile.display_name}</p>}
          {profile.bio && <p className="mt-1 max-w-md whitespace-pre-line text-muted">{profile.bio}</p>}
        </div>
      </section>

      <hr className="my-8 border-line" />

      {reviews.length === 0 ? (
        <p className="py-10 text-center text-muted">
          {isMe ? 'You have no reviews yet.' : 'No shared reviews yet.'}
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-1 sm:gap-3">
          {reviews.map((r) => (
            <Link
              key={r.id}
              to={isMe ? `/review/${r.id}` : `/r/${r.id}`}
              className="group relative block aspect-square overflow-hidden rounded-md bg-surface-2"
            >
              <img src={r.album.cover} alt={r.title || r.album.title} className="h-full w-full object-cover" />
              <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/20 to-transparent p-3 text-white opacity-0 transition focus-within:opacity-100 group-hover:opacity-100 group-focus-visible:opacity-100">
                <span className="line-clamp-2 font-display text-sm font-black leading-tight sm:text-base">
                  {r.title || r.album.title}
                </span>
                <Stars value={r.rating} className="text-sm" />
              </span>
              {!r.is_public && (
                <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-xs font-semibold text-white">
                  {r.friends_only ? 'Friends' : 'Private'}
                </span>
              )}
            </Link>
          ))}
        </div>
      )}

      {modal === 'followers' && <PeopleModal title="Followers" load={loadFollowers} onClose={() => setModal(null)} />}
      {modal === 'following' && <PeopleModal title="Following" load={loadFollowing} onClose={() => setModal(null)} />}
    </Layout>
  )
}
