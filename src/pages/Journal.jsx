import FramedCover from '../components/FramedCover'
import { useApp } from '../lib/AppContext'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { Stars } from '../components/StarRating'
import { btnPrimary } from '../components/ui'
import { listMyReviews, deleteReview } from '../lib/reviews'

const VISIBILITY = (r) => (r.is_public ? 'Public' : r.friends_only ? 'Friends' : 'Private')

export default function Journal() {
  const [reviews, setReviews] = useState(null)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { session } = useApp()
  const myId = session?.user.id

  useEffect(() => {
    listMyReviews()
      .then((list) => setReviews(list.filter((r) => r.user_id === myId)))
      .catch(() => {
        setError('Could not load your reviews. Check your connection and refresh.')
        setReviews([])
      })
  }, [])

  async function remove(id) {
    if (!confirm('Delete this review? This cannot be undone.')) return
    try {
      await deleteReview(id)
      setReviews((list) => list.filter((r) => r.id !== id))
    } catch (e) {
      alert('Could not delete: ' + e.message)
    }
  }

  return (
    <Layout wide>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-black tracking-tight sm:text-6xl">Your journal</h1>
          <p className="mt-2 text-muted">
            {reviews === null
              ? 'Loading your journal…'
              : reviews.length === 0
                ? 'Nothing here yet.'
                : `${reviews.length} album${reviews.length === 1 ? '' : 's'} reviewed by you.`}
          </p>
        </div>
        <button type="button" onClick={() => navigate(`/review/${crypto.randomUUID()}`)} className={btnPrimary}>
          New review
        </button>
      </header>

      {error && (
        <p role="alert" className="mt-6 rounded-xl bg-red-100 px-4 py-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
          {error}
        </p>
      )}

      {reviews?.length === 0 && !error && (
        <div className="mt-16 rounded-3xl border border-dashed border-line p-12 text-center">
          <p className="font-display text-2xl font-black">Start with the album you can't stop playing.</p>
          <p className="mt-2 text-muted">Search for it, rate it, and write down why it stays with you.</p>
          <button
            type="button"
            onClick={() => navigate(`/review/${crypto.randomUUID()}`)}
            className={`${btnPrimary} mt-6`}
          >
            Write your first review
          </button>
        </div>
      )}

      <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
        {reviews?.map((r) => (
          <div key={r.id} className="group relative">
            <Link to={`/review/${r.id}`} className="block">
              <div className="transition group-hover:-translate-y-1">
                <FramedCover frame={r.frame} theme={r.theme} src={r.album.cover} />
              </div>
              <p className="mt-3 font-display text-lg font-black leading-tight">{r.title || r.album.title}</p>
              <p className="text-sm text-muted">{r.album.artist}</p>
              <p className="mt-1 flex items-center gap-2 text-sm">
                <Stars value={r.rating} />
                <span className="rounded-full border border-line px-2 py-0.5 text-xs text-muted">{VISIBILITY(r)}</span>
              </p>
            </Link>
            {r.user_id === myId && (
              <button
                type="button"
                onClick={() => remove(r.id)}
                className="absolute right-2 top-2 rounded-full bg-bg/90 px-3 py-1 text-xs font-semibold opacity-100 shadow focus:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
              >
              Delete
            </button>
            )}
          </div>
        ))}
      </div>
    </Layout>
  )
}
