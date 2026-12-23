import { useEffect, useState } from 'react'
import { getEngagement } from './engagement'

// Like and comment counts for a list of reviews: returns a Map of reviewId -> { likes, liked, comments }.
export function useEngagement(reviews) {
  const [map, setMap] = useState(new Map())
  const key = reviews ? reviews.map((r) => r.id).join(',') : ''

  useEffect(() => {
    if (!key) return
    let cancelled = false
    getEngagement(key.split(','))
      .then((m) => !cancelled && setMap(m))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [key])

  return map
}