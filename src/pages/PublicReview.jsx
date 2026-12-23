import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useCreateBlockNote } from '@blocknote/react'
import { BlockNoteView } from '@blocknote/mantine'
import '@blocknote/core/fonts/inter.css'
import '@blocknote/mantine/style.css'

import Layout from '../components/Layout'
import ThemedCard from '../components/ThemedCard'
import Avatar from '../components/Avatar'
import Splash from '../components/Splash'
import TagLink from '../components/TagLink'
import ListenPanel from '../components/ListenPanel'
import { btnSecondary, btnSmall } from '../components/ui'
import { getTheme } from '../lib/themes'
import { getReview } from '../lib/reviews'
import { getProfileById } from '../lib/social'
import { useApp } from '../lib/AppContext'
import CommentsSection from '../components/CommentsSection'
import LikeButton from '../components/LikeButton'
import { useEngagement } from '../lib/useEngagement'

function ReviewView({ review, author, isOwner }) {
  const editor = useCreateBlockNote({
    initialContent: review.content?.length ? review.content : undefined,
  })
  const { album } = review
  const t = getTheme(review.theme)
  const stats = useEngagement([review]).get(review.id)

  return (
    <Layout wide>
      <div className="lg:mx-auto lg:grid lg:max-w-[1400px] lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-10">
        <div className="min-w-0">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            {author ? (
              <Link to={`/u/${author.username}`} className="inline-flex items-center gap-3 rounded-full">
                <Avatar profile={author} size={40} />
                <span>
                  <span className="block text-xs text-muted">Review by</span>
                  <span className="block font-semibold leading-tight">@{author.username}</span>
                </span>
              </Link>
            ) : (
              <span />
            )}
            {isOwner && (
              <Link to={`/review/${review.id}`} className={`${btnSecondary} ${btnSmall}`}>
                Edit review
              </Link>
            )}
          </div>

          <div className="mb-6 lg:hidden">
            <ListenPanel albumId={album.id} />
          </div>

          <div className="py-3">
            <ThemedCard theme={review.theme} font={review.font} frame={review.frame} banner={review.banner}>
              <div className="flex flex-col gap-5 sm:flex-row">
                <img src={album.cover} alt={album.title} className="h-36 w-36 rounded-lg shadow-lg" />
                <div className="flex flex-col justify-end">
                  <p className="text-sm" style={{ color: t.sub }}>
                    {album.artist}
                    {album.year && `, ${album.year}`}
                    {album.genre && `, ${album.genre}`}
                  </p>
                  <h1 className="text-2xl font-bold">{album.title}</h1>
                  <p className="text-3xl" style={{ color: t.accent }}>
                    {'★'.repeat(review.rating)}
                  </p>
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

              {review.tags?.length > 0 && (
                <ul aria-label="Tags" className="mt-3 flex flex-wrap gap-2">
                  {review.tags.map((tag) => (
                    <li key={tag}>
                      <TagLink
                        tag={tag}
                        className="inline-block rounded-full border px-3 py-1 text-sm"
                        style={{ borderColor: t.sub, color: t.sub }}
                      />
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-6">
                <BlockNoteView editor={editor} editable={false} theme={t.dark ? 'dark' : 'light'} />
              </div>
            </ThemedCard>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <LikeButton reviewId={review.id} likes={stats?.likes ?? 0} liked={stats?.liked ?? false} />
          </div>

          <CommentsSection reviewId={review.id} ownerId={review.user_id} />
        </div>

        <aside className="mt-8 space-y-6 lg:sticky lg:top-24 lg:mt-0">
          <div className="hidden lg:block">
            <ListenPanel albumId={album.id} openOnDesktop />
          </div>

          <p>
            <Link to={`/album/${album.id}`} className="font-semibold text-accent">
              See every review of {album.title}
            </Link>
          </p>
        </aside>
      </div>
    </Layout>
  )
}

export default function PublicReview() {
  const { id } = useParams()
  const { session } = useApp()
  const [state, setState] = useState({ loading: true, review: null, author: null })

  useEffect(() => {
    getReview(id)
      .then(async (review) => {
        const author = review ? await getProfileById(review.user_id) : null
        setState({ loading: false, review, author })
      })
      .catch(() => setState({ loading: false, review: null, author: null }))
  }, [id])

  if (state.loading) return <Splash label="Opening review" />

  if (!state.review) {
    return (
      <Layout>
        <div className="rounded-3xl border border-dashed border-line p-10 text-center">
          <p className="font-display text-2xl font-black">This review isn't available.</p>
          <p className="mt-2 text-muted">
            It may have been deleted, or it's shared with friends only.
            {!session && ' If a friend sent you this link, log in and open it again.'}
          </p>
        </div>
      </Layout>
    )
  }

  return <ReviewView review={state.review} author={state.author} isOwner={session?.user.id === state.review.user_id} />
}