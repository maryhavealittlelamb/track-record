import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../components/Layout'
import Avatar from '../components/Avatar'
import FollowButton from '../components/FollowButton'
import Splash from '../components/Splash'
import { btnPrimary, btnSecondary, btnSmall } from '../components/ui'
import { timeAgo } from '../lib/text'
import {
  NOTIFICATIONS_SEEN,
  follow,
  unfollow,
  getNotifications,
  markNotificationsSeen,
  setFriend,
} from '../lib/social'

export default function Notifications() {
  const [data, setData] = useState(null)
  const [friends, setFriends] = useState(new Set()) // followers you have accepted
  const [following, setFollowing] = useState(new Set())

  useEffect(() => {
    getNotifications()
      .then((d) => {
        setData(d)
        setFollowing(d.following)
        setFriends(new Set(d.items.filter((i) => i.type === 'follow' && i.accepted).map((i) => i.person.id)))
        // Opening this page counts as reading everything on it.
        markNotificationsSeen()
          .then(() => window.dispatchEvent(new Event(NOTIFICATIONS_SEEN)))
          .catch(() => {})
      })
      .catch(() => setData({ items: [], seenAt: null, following: new Set(), failed: true }))
  }, [])

  async function toggleFriend(person) {
    const was = friends.has(person.id)
    const next = new Set(friends)
    if (was) next.delete(person.id)
    else next.add(person.id)
    setFriends(next)
    try {
      await setFriend(person.id, !was)
    } catch {
      setFriends(friends)
    }
  }

  async function toggleFollow(person) {
    const was = following.has(person.id)
    const next = new Set(following)
    if (was) next.delete(person.id)
    else next.add(person.id)
    setFollowing(next)
    try {
      if (was) await unfollow(person.id)
      else await follow(person.id)
    } catch {
      setFollowing(following)
    }
  }

  if (!data) return <Splash label="Opening notifications" />

  const isNew = (item) => !data.seenAt || new Date(item.at) > new Date(data.seenAt)

  return (
    <Layout>
      <h1 className="font-display text-4xl font-black tracking-tight">Notifications</h1>
      <p className="mt-2 text-muted">
        Anyone can follow you and see your public reviews. Accept someone as a friend to let them see your
        friends-only reviews.
      </p>

      {data.failed && (
        <p role="alert" className="mt-6 rounded-xl bg-red-100 px-4 py-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
          Could not load your notifications. Check your connection and refresh.
        </p>
      )}

      {!data.failed && data.items.length === 0 && (
        <div className="mt-8 rounded-3xl border border-dashed border-line p-10 text-center">
          <p className="font-display text-2xl font-black">Nothing yet.</p>
          <p className="mt-2 text-muted">When someone follows you, it shows up here.</p>
        </div>
      )}

      <ul className="mt-8 divide-y divide-line">
  {data.items.map((item) => {
    const { person } = item
    const about = item.type === 'like' || item.type === 'comment'
    const target = about ? `/r/${item.review.id}` : `/u/${person.username}`
    const albumName = item.review?.album?.title

    return (
      <li key={item.key} className="flex flex-wrap items-center gap-3 py-4">
        <Link to={target} className="flex min-w-0 flex-1 basis-56 items-center gap-3">
          <Avatar profile={person} size={48} />
          <span className="min-w-0">
            <span className="block leading-snug">
              <span className="font-semibold">{person.username}</span>{' '}
              {item.type === 'follow' && 'started following you.'}
              {item.type === 'accepted' && 'accepted you as a friend.'}
              {item.type === 'like' && `liked your review of ${albumName}.`}
              {item.type === 'comment' && `commented on your review of ${albumName}.`}
            </span>
            {item.type === 'comment' && (
              <span className="mt-0.5 block line-clamp-2 text-sm text-muted">“{item.body}”</span>
            )}
            <span className="block text-sm text-muted">
              {isNew(item) && (
                <span className="mr-2 rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-accent-fg">New</span>
              )}
              {timeAgo(item.at)}
              {item.type === 'accepted' && ' · You can now see their friends-only reviews.'}
            </span>
          </span>
        </Link>

        {item.type === 'follow' && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => toggleFriend(person)}
              aria-pressed={friends.has(person.id)}
              className={`${friends.has(person.id) ? btnSecondary : btnPrimary} ${btnSmall}`}
            >
              {friends.has(person.id) ? 'Friend ✓' : 'Accept as friend'}
            </button>
            <FollowButton following={following.has(person.id)} onToggle={() => toggleFollow(person)} />
          </div>
        )}
      </li>
    )
  })}
</ul>
    </Layout>
  )
}