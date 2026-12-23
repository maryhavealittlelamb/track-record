import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import Avatar from './Avatar'
import FollowButton from './FollowButton'
import { useApp } from '../lib/AppContext'
import { btnPrimary, btnSecondary, btnSmall } from './ui'
import { follow, unfollow, getMyFollowingIds, getFriendApprovals, setFriend } from '../lib/social'

// A popup list of people, used for "followers" and "following" on a profile.
// It is attached straight to <body>, so the page's top bar and bottom tab bar can't affect it.
export default function PeopleModal({ title, load, onClose, manageFriends = false }) {
  const { session } = useApp()
  const myId = session?.user.id
  const [people, setPeople] = useState(null)
  const [mine, setMine] = useState(new Set())
  const [friends, setFriends] = useState(new Set())
  const [error, setError] = useState('')

  useEffect(() => {
    load()
      .then(setPeople)
      .catch(() => setError('Could not load this list. Try again.'))
    if (myId) getMyFollowingIds().then(setMine).catch(() => {})
    if (myId && manageFriends) getFriendApprovals().then(setFriends).catch(() => {})
  }, [load, myId, manageFriends])

  // Close with Escape, and stop the page behind from scrolling while the popup is open.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])

  async function toggle(person) {
    const was = mine.has(person.id)
    const next = new Set(mine)
    if (was) next.delete(person.id)
    else next.add(person.id)
    setMine(next)
    try {
      if (was) await unfollow(person.id)
      else await follow(person.id)
    } catch {
      setMine(mine)
    }
  }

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

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[80vh] w-full max-w-md flex-col rounded-t-3xl border border-line bg-surface text-fg sm:rounded-3xl"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-xl font-black">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full text-2xl leading-none text-muted hover:bg-surface-2"
          >
            ×
          </button>
        </div>

        <div className="overflow-y-auto p-2">
          {error && <p className="p-4 text-sm text-red-600 dark:text-red-400">{error}</p>}
          {!error && people === null && <p className="p-4 text-sm text-muted">Loading…</p>}
          {people?.length === 0 && <p className="p-4 text-sm text-muted">No one here yet.</p>}

          {people?.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-3 rounded-2xl p-3 hover:bg-surface-2">
              <Link to={`/u/${p.username}`} onClick={onClose} className="flex min-w-0 flex-1 basis-32 items-center gap-3">
                <Avatar profile={p} size={44} />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{p.username}</span>
                  {p.display_name && <span className="block truncate text-sm text-muted">{p.display_name}</span>}
                </span>
              </Link>
              {myId && p.id !== myId && (
                <div className="flex shrink-0 flex-wrap justify-end gap-2">
                  {manageFriends && (
                    <button
                      type="button"
                      onClick={() => toggleFriend(p)}
                      aria-pressed={friends.has(p.id)}
                      className={`${friends.has(p.id) ? btnSecondary : btnPrimary} ${btnSmall}`}
                    >
                      {friends.has(p.id) ? 'Friend ✓' : 'Accept as friend'}
                    </button>
                  )}
                  <FollowButton following={mine.has(p.id)} onToggle={() => toggle(p)} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  )
}