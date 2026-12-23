import { useState } from 'react'
import { MAX_TAGS, MAX_TAG_LENGTH, normalizeTag, suggestionsFor } from '../lib/tags'

// Tag box for a review: chosen tags, a field for your own, and suggestions to tap.
// `colors` are the review theme's colours (text, sub, accent) so it matches the card.
export default function TagEditor({ tags, onChange, album, colors }) {
  const [draft, setDraft] = useState('')
  const [showAll, setShowAll] = useState(false)
  const full = tags.length >= MAX_TAGS

  function addFromDraft() {
    const next = [...tags]
    for (const part of draft.split(',')) {
      const tag = normalizeTag(part)
      if (tag && !next.includes(tag) && next.length < MAX_TAGS) next.push(tag)
    }
    if (next.length !== tags.length) onChange(next)
    setDraft('')
  }

  function addSuggestion(tag) {
    if (!full && !tags.includes(tag)) onChange([...tags, tag])
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addFromDraft()
    } else if (e.key === 'Backspace' && draft === '' && tags.length > 0) {
      onChange(tags.slice(0, -1))
    }
  }

  const suggestions = suggestionsFor(album).filter((s) => !tags.includes(s))
  const shown = showAll ? suggestions : suggestions.slice(0, 10)

  return (
    <div className="mt-6">
      <div className="mb-2 flex items-baseline justify-between">
        <p className="text-sm font-semibold" style={{ color: colors.sub }}>
          Tags
        </p>
        <p className="text-xs" style={{ color: colors.sub }}>
          {tags.length}/{MAX_TAGS}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full border py-1 pl-3 pr-1 text-sm"
            style={{
              borderColor: colors.accent,
              background: `color-mix(in srgb, ${colors.accent} 16%, transparent)`,
              color: colors.text,
            }}
          >
            {tag}
            <button
              type="button"
              onClick={() => onChange(tags.filter((t) => t !== tag))}
              aria-label={`Remove tag ${tag}`}
              className="flex h-5 w-5 items-center justify-center rounded-full text-base leading-none opacity-70 hover:opacity-100"
            >
              ×
            </button>
          </span>
        ))}

        {!full && (
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={addFromDraft}
            maxLength={MAX_TAG_LENGTH + 10}
            placeholder="Add your own tag…"
            aria-label="Add a tag"
            className="min-w-40 flex-1 border-0 border-b bg-transparent px-1 py-1 text-sm outline-none placeholder:opacity-50"
            style={{ borderColor: colors.sub, color: colors.text }}
          />
        )}
      </div>

      {full && (
        <p className="mt-2 text-xs" style={{ color: colors.sub }}>
          That's the most tags a review can have. Remove one to add another.
        </p>
      )}

      {!full && suggestions.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs" style={{ color: colors.sub }}>
            Try:
          </span>
          {shown.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => addSuggestion(tag)}
              className="rounded-full border border-dashed px-3 py-1 text-sm transition hover:opacity-100"
              style={{ borderColor: colors.sub, color: colors.sub }}
            >
              + {tag}
            </button>
          ))}
          {suggestions.length > 10 && (
            <button
              type="button"
              onClick={() => setShowAll((s) => !s)}
              className="px-2 py-1 text-sm underline"
              style={{ color: colors.sub }}
            >
              {showAll ? 'Show fewer' : 'Show more'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}