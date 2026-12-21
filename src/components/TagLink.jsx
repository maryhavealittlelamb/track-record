import { Link } from 'react-router-dom'

// A tag that opens the page of every review with that tag.
export default function TagLink({ tag, className = '', style }) {
  return (
    <Link to={`/tag/${encodeURIComponent(tag)}`} className={className} style={style}>
      {tag}
    </Link>
  )
}