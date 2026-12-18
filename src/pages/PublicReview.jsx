import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useCreateBlockNote } from '@blocknote/react'
import { BlockNoteView } from '@blocknote/mantine'
import '@blocknote/core/fonts/inter.css'
import '@blocknote/mantine/style.css'
import { getReview } from '../lib/reviews'

function ReviewView({ review }) {
  const editor = useCreateBlockNote({
    initialContent: review.content?.length ? review.content : undefined,
  })
  const { album } = review

  return (
    <div className="mx-auto max-w-3xl p-6">
      <Link to="/" className="text-sm text-neutral-500">← Album Journal</Link>

      <div className="mt-6 flex gap-5">
        <img src={album.cover} alt={album.title} className="h-40 w-40 rounded-lg shadow-lg" />
        <div className="flex flex-col justify-end">
          <p className="text-sm text-neutral-500">
            {album.artist} · {album.year} · {album.genre}
          </p>
          <h1 className="text-2xl font-bold">{album.title}</h1>
          <p className="text-3xl text-amber-400">{'★'.repeat(review.rating)}</p>
        </div>
      </div>

      {review.title && <h2 className="mt-8 text-3xl font-bold">{review.title}</h2>}
      {review.mood && (
        <span className="mt-3 inline-block rounded-full border px-3 py-1 text-sm text-neutral-600">
          {review.mood}
        </span>
      )}

      <div className="mt-6">
        <BlockNoteView editor={editor} editable={false} theme="light" />
      </div>
    </div>
  )
}

export default function PublicReview() {
  const { id } = useParams()
  const [state, setState] = useState({ loading: true, review: null })

  useEffect(() => {
    getReview(id)
      .then((review) => setState({ loading: false, review }))
      .catch(() => setState({ loading: false, review: null }))
  }, [id])

  if (state.loading) return <p className="p-6 text-neutral-500">Loading...</p>
  if (!state.review) return <p className="p-6 text-neutral-500">This review doesn't exist or is private.</p>
  return <ReviewView review={state.review} />
}