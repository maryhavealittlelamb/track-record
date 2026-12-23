import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Avatar from './Avatar'
import SectionTitle from './SectionTitle'
import { btnPrimary, inputCls } from './ui'
import { useApp } from '../lib/AppContext'
import { addComment, deleteComment, listComments } from '../lib/engagement'
import { timeAgo } from '../lib/text'

const MAX = 500

// The comments under a review, plus a box to add your own.
export default function CommentsSection({ reviewId, ownerId }) {
  const { session, profile } = useApp()
  const myId = session?.user.id
  const [comments, setComments] = useState(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    listComments(reviewId)
      .then((list) => !cancelled && setComments(list))
      .catch(() => !cancelled && (setComments([]), setError('Could not load comments.')))
    return () => {
      cancelled = true
    }
  }, [reviewId])

  async function submit(e) {
    e.preventDefault()
    if (!text.trim()) return
    setBusy(true)
    setError('')
    try {
      const row = await addComment(reviewId, text)
      setComments((list) => [...(list || []), { ...row, author: profile }])
      setText('')
    } catch (err) {
      setError(`Could not post your comment: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  async function remove(id) {
    const before = comments
    setComments(before.filter((c) => c.id !== id))
    try {
      await deleteComment(id)
    } catch (err) {
      setComments(before)
      setError(err.message)
    }
  }

  return (
    <section aria-label="Comments" className="mt-10">
      <SectionTitle>{comments?.length ? `Comments (${comments.length})` : 'Comments'}</SectionTitle>

      {comments === null && <p className="text-sm text-muted">Loading comments…</p>}
      {comments?.length === 0 && !error && <p className="text-sm text-muted">No comments yet. Be the first.</p>}

      <ul className="space-y-5">
        {comments?.map((c) => (
          <li key={c.id} className="flex gap-3">
            <Link to={`/u/${c.author?.username || ''}`} className="shrink-0">
              <Avatar profile={c.author} size={36} />
            </Link>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                <Link to={`/u/${c.author?.username || ''}`} className="font-semibold">
                  {c.author?.username || 'unknown'}
                </Link>
                <span className="text-muted">{timeAgo(c.created_at)}</span>
                {(c.user_id === myId || ownerId === myId) && (
                  <button
                    type="button"
                    onClick={() => remove(c.id)}
                    aria-label={`Delete comment by ${c.author?.username || 'unknown'}`}
                    className="ml-auto text-xs font-semibold text-muted hover:text-fg"
                  >
                    Delete
                  </button>
                )}
              </p>
              <p className="mt-1 whitespace-pre-wrap break-words">{c.body}</p>
            </div>
          </li>
        ))}
      </ul>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-100 px-4 py-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200"
        >
          {error}
        </p>
      )}

      {session ? (
        <form onSubmit={submit} className="mt-6">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={MAX}
            rows={3}
            placeholder="Write a comment…"
            aria-label="Write a comment"
            className={inputCls}
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-muted">
              {text.length}/{MAX}
            </span>
            <button disabled={busy || !text.trim()} className={btnPrimary}>
              {busy ? 'Posting…' : 'Post comment'}
            </button>
          </div>
        </form>
      ) : (
        <p className="mt-6 text-sm">
          <Link to="/login" className="font-semibold text-accent">
            Log in
          </Link>{' '}
          to comment.
        </p>
      )}
    </section>
  )
}