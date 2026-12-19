import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useCreateBlockNote } from '@blocknote/react'
import { BlockNoteView } from '@blocknote/mantine'
import '@blocknote/core/fonts/inter.css'
import '@blocknote/mantine/style.css'

import ThemedCard from '../components/ThemedCard'
import { getTheme } from '../lib/themes'
import { getReview } from '../lib/reviews'
import { getProfileById } from '../lib/social'

function ReviewView({ review, author }) {
  const editor = useCreateBlockNote({
    initialContent: review.content?.length ? review.content : undefined,
  })
  const { album } = review
  const t = getTheme(review.theme)

  return (
    <div className="mx-auto max-w-3xl p-6">
      <Link to="/" className="text-sm text-neutral-500">← Track Record</Link>
      {author && (
        <Link to={`/u/${author.username}`} className="mt-2 block text-sm text-neutral-500">
          Review by @{author.username}
        </Link>
      )}

      <div className="mt-4">
        <ThemedCard theme={review.theme} font={review.font} banner={review.banner}>
          <div className="flex flex-col gap-5 sm:flex-row">
            <img src={album.cover} alt={album.title} className="h-36 w-36 rounded-lg shadow-lg" />
            <div className="flex flex-col justify-end">
              <p className="text-sm" style={{ color: t.sub }}>
                {album.artist} · {album.year} · {album.genre}
              </p>
              <h1 className="text-2xl font-bold">{album.title}</h1>
              <p className="text-3xl" style={{ color: t.accent }}>{'★'.repeat(review.rating)}</p>
            </div>
          </div>

          {review.title && <h2 className="mt-8 text-3xl font-bold">{review.title}</h2>}
          {review.mood && (
            <span
              className="mt-3 inline-block rounded-full border px-3 py-1 text-sm"
              style={{ borderColor: t.accent, color: t.accent }}
            >
              {review.mood}
            </span>
          )}

          <div className="mt-6">
            <BlockNoteView editor={editor} editable={false} theme={t.dark ? 'dark' : 'light'} />
          </div>
        </ThemedCard>
      </div>
    </div>
  )
}

export default function PublicReview() {
  const { id } = useParams()
  const [state, setState] = useState({ loading: true, review: null, author: null })

  useEffect(() => {
    getReview(id)
      .then(async (review) => {
        const author = review ? await getProfileById(review.user_id) : null
        setState({ loading: false, review, author })
      })
      .catch(() => setState({ loading: false, review: null, author: null }))
  }, [id])

  if (state.loading) return <p className="p-6 text-neutral-500">Loading...</p>
  if (!state.review)
    return (
      <div className="p-6 text-neutral-500">
        <p>This review doesn't exist or isn't shared with you.</p>
        <Link to="/login" className="mt-2 inline-block underline">Sign in</Link>
        <span> if it's a friends-only review.</span>
      </div>
    )
  return <ReviewView review={state.review} author={state.author} />
}