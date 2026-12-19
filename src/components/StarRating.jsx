// Clickable stars for the editor.
export default function StarRating({ value, onChange }) {
  return (
    <div className="flex gap-1 text-3xl" role="group" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n === value ? 0 : n)}
          className={n <= value ? 'text-amber-400' : 'opacity-30'}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          aria-pressed={n <= value}
        >
          ★
        </button>
      ))}
    </div>
  )
}

// Read-only stars for lists.
export function Stars({ value = 0, className = '' }) {
  return (
    <span className={className} role="img" aria-label={`${value} out of 5 stars`}>
      <span className="text-amber-400">{'★'.repeat(value)}</span>
      <span className="opacity-25">{'★'.repeat(Math.max(0, 5 - value))}</span>
    </span>
  )
}
