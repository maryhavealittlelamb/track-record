import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import Layout from '../components/Layout'
import ReviewRow from '../components/ReviewRow'
import Splash from '../components/Splash'
import { getMyShelf, getTagReviews } from '../lib/social'
import { useApp } from '../lib/AppContext'
import { useEngagement } from '../lib/useEngagement'

// Remounts for each tag, so the page always starts fresh.
export default function TagPage() {
  const { tag } = useParams()
  return <TagView key={tag} tag={tag} />
}

function TagView({ tag }) {
  const { session } = useApp()
  const [reviews, setReviews] = useState(null)
  const [shelf, setShelf] = useState(new Map())
  const myId = session?.user.id

  useEffect(() => {
    let cancelled = false
    getTagReviews(tag)
      .then((list) => !cancelled && setReviews(list))
      .catch(() => !cancelled && setReviews([]))
    if (myId) getMyShelf().then((m) => !cancelled && setShelf(m)).catch(() => {})
    return () => {
      cancelled = true
    }
  }, [tag, myId])

  const engagement = useEngagement(reviews)

  if (reviews === null) return <Splash label="Opening tag" />

  return (
    <Layout wide>
      <p className="text-sm text-muted">Tag</p>
      <h1 className="font-display text-4xl font-black tracking-tight sm:text-5xl">{tag}</h1>
      <p className="mt-2 text-muted">
        {reviews.length === 0
          ? 'No shared reviews have this tag yet.'
          : `${reviews.length} shared review${reviews.length === 1 ? '' : 's'}`}
      </p>

      <div className=" xl:grid xl:grid-cols-2 cl:gap-5 2xl:grid-cols-3">
        {reviews.map((r) => (
          <ReviewRow key={r.id} review={r} shelf={shelf} engagement={engagement.get(r.id)} />
        ))}
      </div>
    </Layout>
  )
}