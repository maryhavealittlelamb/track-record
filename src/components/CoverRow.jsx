import { Link } from 'react-router-dom'
import { Stars } from './StarRating'

// A scrolling row of album covers. Each item: { key, to, cover, label, rating, caption }.
export default function CoverRow({ items }) {
  return (
    <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
      {items.map((item) => (
        <li key={item.key} className="w-32 shrink-0 sm:w-36 xl:w-44">
          <Link to={item.to} className="group block">
            <img
              src={item.cover}
              alt={item.label}
              className="aspect-square w-full rounded-md shadow-md ring-2 ring-transparent transition group-hover:ring-accent"
            />
            <span className="mt-2 block truncate text-sm font-semibold">{item.label}</span>
            {item.rating > 0 && <Stars value={Math.round(item.rating)} className="text-xs" />}
            {item.caption && <span className="block text-xs text-muted">{item.caption}</span>}
          </Link>
        </li>
      ))}
    </ul>
  )
}