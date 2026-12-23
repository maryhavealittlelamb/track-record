import { useState } from 'react'
import TrackPreview from './TrackPreview'

// A one-line "Listen" bar that opens the song previews. It stays small until opened,
// so it can sit near the top of a page without pushing the content down.
// `openOnDesktop` opens it by default on wide screens, where there is room.
export default function ListenPanel({ albumId, openOnDesktop = false }) {
  const [open, setOpen] = useState(
    () => openOnDesktop && typeof window !== 'undefined' && !!window.matchMedia?.('(min-width: 1024px)').matches,
  )

  return (
    <section aria-label="Listen" className="rounded-2xl border border-line bg-surface">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-fg">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">Listen</span>
          <span className="block text-sm text-muted">30-second previews of the songs</span>
        </span>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`shrink-0 text-muted transition ${open ? 'rotate-180' : ''}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="border-t border-line px-4 pb-4 pt-2">
          <TrackPreview albumId={albumId} />
        </div>
      )}
    </section>
  )
}