// How the ratings are spread: one bar per star count, longest bar = the most common rating.
export default function RatingBars({ counts }) {
  const max = Math.max(1, ...counts.slice(1))
  return (
    <ul className="space-y-1.5" aria-label="Rating breakdown">
      {[5, 4, 3, 2, 1].map((stars) => (
        <li key={stars} className="flex items-center gap-3 text-sm">
          <span className="w-8 shrink-0 text-muted">{stars}★</span>
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
            <span
              className="block h-full rounded-full bg-amber-400"
              style={{ width: `${(counts[stars] / max) * 100}%` }}
            />
          </span>
          <span className="w-6 shrink-0 text-right text-muted">{counts[stars]}</span>
          <span className="sr-only">
            {counts[stars]} rating{counts[stars] === 1 ? '' : 's'} of {stars} stars
          </span>
        </li>
      ))}
    </ul>
  )
}