import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Layout from '../components/Layout'
import RatingBars from '../components/RatingBars'
import ReviewRow from '../components/ReviewRow'
import SectionTitle from '../components/SectionTitle'
import Splash from '../components/Splash'
import TrackPreview from '../components/TrackPreview'
import { Stars } from '../components/StarRating'
import { btnPrimary, btnSecondary, selectCls } from '../components/ui'
import { useApp } from '../lib/AppContext'
import { useEngagement } from '../lib/useEngagement'
import { lookupAlbum } from '../lib/itunes'
import { getAlbumReviews, getMyShelf } from '../lib/social'

// Remounts for each album, so the page always starts fresh.
export default function AlbumPage() {
  const { id } = useParams()
  return <AlbumView key={id} id={id} />
}

function AlbumView({ id }) {
  const { session } = useApp()
  const navigate = useNavigate()
  const [state, setState] = useState({ loading: true, album: null, reviews: [] })
  const [shelf, setShelf] = useState(new Map())
  const [sort, setSort] = useState('newest')
  const myId = session?.user.id

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const reviews = await getAlbumReviews(id)
        const album = reviews[0]?.album || (await lookupAlbum(id))
        if (!cancelled) setState({ loading: false, album, reviews })
      } catch {
        if (!cancelled) setState({ loading: false, album: null, reviews: [] })
      }
    })()
    if (myId) getMyShelf().then((m) => !cancelled && setShelf(m)).catch(() => {})
    return () => {
      cancelled = true
    }
  }, [id, myId])

  // Ratings come from public reviews only, so everyone sees the same numbers.
  const stats = useMemo(() => {
    const counts = [0, 0, 0, 0, 0, 0]
    let total = 0
    let rated = 0
    for (const r of state.reviews) {
      if (!r.is_public || !(r.rating > 0)) continue
      counts[r.rating] += 1
      total += r.rating
      rated += 1
    }
    return { counts, rated, average: rated ? total / rated : 0 }
  }, [state.reviews])

  const sorted = useMemo(() => {
    const list = [...state.reviews]
    if (sort === 'highest') list.sort((a, b) => b.rating - a.rating)
    if (sort === 'lowest') list.sort((a, b) => a.rating - b.rating)
    return list
  }, [state.reviews, sort])

  const engagement = useEngagement(state.reviews)

  if (state.loading) return <Splash label="Opening album" />

  const { album, reviews } = state
  if (!album) {
    return (
      <Layout>
        <div className="rounded-3xl border border-dashed border-line p-10 text-center">
          <p className="font-display text-2xl font-black">We couldn't find that album.</p>
          <p className="mt-2 text-muted">Check your connection, or search for it from a new review.</p>
        </div>
      </Layout>
    )
  }

  const mine = reviews.find((r) => r.user_id === myId)
  const writeReview = () => navigate(`/review/${crypto.randomUUID()}`, { state: { album } })

  return (
    <Layout wide>
      <section className="flex flex-col gap-8 sm:flex-row">
        <img src={album.cover} alt={`${album.title} cover`} className="aspect-square w-56 shrink-0 rounded-lg shadow-xl sm:w-64" />

        <div className="min-w-0 flex-1">
          <h1 className="font-display text-4xl font-black leading-tight tracking-tight sm:text-5xl">{album.title}</h1>
          <p className="mt-2 text-lg text-muted">
            {album.artist}
            {album.year && `, ${album.year}`}
            {album.genre && `, ${album.genre}`}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {myId && mine && (
              <Link to={`/review/${mine.id}`} className={btnSecondary}>
                Edit your review
              </Link>
            )}
            {myId && !mine && (
              <button type="button" onClick={writeReview} className={btnPrimary}>
                Write your review
              </button>
            )}
            {!myId && (
              <Link to="/login" className={btnPrimary}>
                Log in to write a review
              </Link>
            )}
          </div>

          <div className="mt-8 max-w-sm">
            {stats.rated > 0 ? (
              <>
                <div className="mb-4 flex items-end gap-3">
                  <span className="font-display text-5xl font-black leading-none">{stats.average.toFixed(1)}</span>
                  <div>
                    <Stars value={Math.round(stats.average)} className="text-xl" />
                    <p className="text-sm text-muted">
                      from {stats.rated} rating{stats.rated === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>
                <RatingBars counts={stats.counts} />
              </>
            ) : (
              <p className="text-muted">No ratings yet. Yours could be the first.</p>
            )}
          </div>
        </div>
      </section>

    <section className="mt-12" aria-label="Listen">
        <SectionTitle>Listen</SectionTitle>
        <div className="max-w-3xl">
          <TrackPreview albumId={album.id} />
        </div>
    </section>

      <section className="mt-12" aria-label="Reviews">
        <SectionTitle
          right={
            reviews.length > 1 && (
              <label className="flex items-center gap-2 text-sm text-muted">
                Sort
                <select value={sort} onChange={(e) => setSort(e.target.value)} className={selectCls}>
                  <option value="newest">Newest</option>
                  <option value="highest">Highest rated</option>
                  <option value="lowest">Lowest rated</option>
                </select>
              </label>
            )
          }
        >
          {reviews.length ? `Reviews (${reviews.length})` : 'Reviews'}
        </SectionTitle>

        {reviews.length === 0 && <p className="text-muted">No reviews of this album yet.</p>}

        <div className="xl:grid xl:grid-cols-2 xl:gap-5 2xl:grid-cols-3">
          {sorted.map((r) => (
            <ReviewRow key={r.id} review={r} shelf={shelf} engagement={engagement.get(r.id)} />
          ))}
        </div>
      </section>
    </Layout>
  )
}