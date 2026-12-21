import { Link } from 'react-router-dom'
import SectionTitle from './SectionTitle'

export default function PopularTags({ tags }) {
  if (!tags?.length) return null
  return (
    <section aria-label="Popular tags">
      <SectionTitle>Popular tags</SectionTitle>
      <ul className="flex flex-wrap gap-2">
        {tags.map(({ tag, count }) => (
          <li key={tag}>
            <Link
              to={`/tag/${encodeURIComponent(tag)}`}
              className="inline-block rounded-full border border-line bg-surface px-3 py-1 text-sm transition hover:bg-surface-2"
              title={`${count} review${count === 1 ? '' : 's'}`}
            >
              {tag}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}