import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { listMyReviews, deleteReview } from '../lib/reviews'
import { supabase } from '../lib/supabase'

export default function Home() {
  const [reviews, setReviews] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    listMyReviews().then(setReviews).catch(() => setReviews([]))
  }, [])

  async function remove(id) {
    if (!confirm('Delete this review?')) return
    await deleteReview(id)
    setReviews((list) => list.filter((r) => r.id !== id))
  }

  return (
    <div className="mx-auto max-w-4xl p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Album Journal</h1>
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/review/${crypto.randomUUID()}`)}
            className="rounded-lg bg-neutral-900 px-5 py-2 text-white"
          >
            + New review
          </button>
          <button onClick={() => supabase.auth.signOut()} className="rounded-lg border px-4 py-2 text-sm">
            Sign out
          </button>
        </div>
      </header>

      {reviews === null && <p className="mt-16 text-center text-neutral-500">Loading...</p>}
      {reviews?.length === 0 && (
        <p className="mt-16 text-center text-neutral-500">
          No reviews yet. Start with the album you can't stop playing.
        </p>
      )}

      <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3">
        {reviews?.map((r) => (
          <div key={r.id} className="group relative">
            <Link to={`/review/${r.id}`}>
              <img src={r.album.cover} alt={r.album.title} className="aspect-square w-full rounded-lg shadow" />
              <p className="mt-2 font-semibold leading-tight">{r.title || r.album.title}</p>
              <p className="text-sm text-neutral-500">
                {r.album.artist} {r.is_public && '· 🌐'}
              </p>
              <p className="text-amber-400">{'★'.repeat(r.rating)}</p>
            </Link>
            <button
              onClick={() => remove(r.id)}
              className="absolute right-2 top-2 hidden rounded bg-white/90 px-2 py-1 text-xs group-hover:block"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}