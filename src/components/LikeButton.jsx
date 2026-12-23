import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../lib/AppContext'
import { likeReview, unlikeReview } from '../lib/engagement'

// A heart with a count. Tap to like, tap again to unlike.
export default function LikeButton({ reviewId, likes = 0, liked = false }) {
  const { session } = useApp()
  const navigate = useNavigate()
  const [override, setOverride] = useState(null) // your own taps win over the loaded numbers
  const current = override ?? { likes, liked }

  async function toggle() {
    if (!session) return navigate('/login')
    const before = current
    const next = { liked: !before.liked, likes: before.likes + (before.liked ? -1 : 1) }
    setOverride(next)
    try {
      if (before.liked) await unlikeReview(reviewId)
      else await likeReview(reviewId)
    } catch {
      setOverride(before)
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={current.liked}
      aria-label={current.liked ? 'Unlike this review' : 'Like this review'}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
        current.liked
          ? 'border-rose-400 bg-rose-500/10 text-rose-500'
          : 'border-line bg-surface text-muted hover:bg-surface-2 hover:text-fg'
      }`}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill={current.liked ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2.1 0 3.8 1.2 5.6 3.3C13.8 6.2 15.5 5 17.6 5 21 5 23.1 8.4 21.6 11.8 19.5 16.4 12 21 12 21z" />
      </svg>
      <span>{current.likes}</span>
    </button>
  )
}