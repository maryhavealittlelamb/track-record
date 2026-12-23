import { Link } from 'react-router-dom'
import Avatar from './Avatar'
import LikeButton from './LikeButton'
import { Stars } from './StarRating'
import TagLink from './TagLink'
import { blocksToExcerpt, timeAgo } from '../lib/text'

// One review in a list: cover, album, who wrote it, stars, and the start of the text.
export default function ReviewRow({ review, shelf, engagement }) {
  const { album, author } = review
  const mine = shelf?.get(String(album.id))
  const excerpt = blocksToExcerpt(review.content, 240)

  return (
    <article className="flex gap-4 border-t border-line py-5 first:border-t-0 first:pt-0 xl:rounded-2xl xl:border xl:bg-surface xl:p-5 xl:first:border xl:first:p-5">
      <Link to={`/album/${album.id}`} className="shrink-0" aria-label={`${album.title}, album page`}>
        <img src={album.cover} alt="" className="h-24 w-24 rounded-md shadow-md sm:h-28 sm:w-28" />
      </Link>

      <div className="min-w-0 flex-1">
        <h3 className="font-display text-xl font-black leading-tight">
          <Link to={`/album/${album.id}`}>{album.title}</Link>
          {album.year && <span className="ml-2 text-base font-normal text-muted">{album.year}</span>}
        </h3>
        <p className="text-sm text-muted">{album.artist}</p>

        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <Link to={`/u/${author?.username || ''}`} className="inline-flex items-center gap-2 font-semibold">
            <Avatar profile={author} size={22} />
            {author?.username || 'unknown'}
          </Link>
          <Stars value={review.rating} />
          <span className="text-muted">{timeAgo(review.updated_at)}</span>
          {!review.is_public && (
            <span className="rounded-full border border-line px-2 py-0.5 text-xs text-muted">
              {review.friends_only ? 'Friends' : 'Private'}
            </span>
          )}
        </p>

        {review.title && (
          <p className="mt-2 font-semibold">
            <Link to={`/r/${review.id}`}>{review.title}</Link>
          </p>
        )}
        {excerpt && <p className="mt-1 line-clamp-4 text-[15px] leading-relaxed text-fg/90">{excerpt}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <Link to={`/r/${review.id}`} className="text-sm font-semibold text-accent">
            Read review
          </Link>
          <LikeButton reviewId={review.id} likes={engagement?.likes ?? 0} liked={engagement?.liked ?? false} />
          <Link to={`/r/${review.id}`} className="text-sm text-muted hover:text-fg">
            {engagement?.comments ?? 0} comment{engagement?.comments === 1 ? '' : 's'}
          </Link>
        </div>

        {review.tags?.length > 0 && (
          <ul aria-label="Tags" className="mt-2 flex flex-wrap gap-1.5">
            {review.tags.slice(0, 4).map((tag) => (
              <li key={tag}>
                <TagLink
                  tag={tag}
                  className="inline-block rounded-full border border-line px-2 py-0.5 text-xs text-muted hover:text-fg"
                />
              </li>
            ))}
          </ul>
        )}

        {mine !== undefined && (
          <p className="mt-2 text-sm text-accent">
            You reviewed this too
            {mine > 0 && review.rating > 0 && `. You gave it ${mine}★, they gave it ${review.rating}★.`}
          </p>
        )}
      </div>
    </article>
  )
}