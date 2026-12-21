import { useEffect, useRef, useState } from 'react'
import { lookupTracks } from '../lib/itunes'

const minutes = (ms) => {
  const total = Math.round(ms / 1000)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

// A short track list where each song plays a 30-second preview. Only one plays at a time.
export default function TrackPreview({ albumId, limit = 6 }) {
  const [tracks, setTracks] = useState(null)
  const [failed, setFailed] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [playingId, setPlayingId] = useState(null)
  const [progress, setProgress] = useState(0)
  const audioRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    lookupTracks(albumId)
      .then((list) => !cancelled && setTracks(list))
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
    }
  }, [albumId])

  // One audio player for the whole list. It stops when you leave the page.
  useEffect(() => {
    const audio = new Audio()
    audio.preload = 'none'
    audioRef.current = audio

    const onTime = () => setProgress(audio.duration ? audio.currentTime / audio.duration : 0)
    const onStop = () => {
      setPlayingId(null)
      setProgress(0)
    }
    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('ended', onStop)
    audio.addEventListener('error', onStop)

    return () => {
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('ended', onStop)
      audio.removeEventListener('error', onStop)
      audio.pause()
      audio.removeAttribute('src')
    }
  }, [])

  async function toggle(track) {
    const audio = audioRef.current
    if (playingId === track.id) {
      audio.pause()
      setPlayingId(null)
      setProgress(0)
      return
    }
    audio.src = track.previewUrl
    setPlayingId(track.id)
    setProgress(0)
    try {
      await audio.play()
    } catch {
      setPlayingId(null) // the browser refused, or the file wouldn't load
    }
  }

  if (failed) return <p className="text-sm text-muted">Previews couldn't be loaded right now.</p>
  if (tracks === null) return <p className="text-sm text-muted">Loading tracks…</p>
  if (tracks.length === 0) return <p className="text-sm text-muted">No previews are available for this album.</p>

  const shown = showAll ? tracks : tracks.slice(0, limit)

  return (
    <div>
      <ul className="divide-y divide-line">
        {shown.map((track) => {
          const playing = playingId === track.id
          return (
            <li key={track.id} className="relative flex items-center gap-3 py-2">
              <button
                type="button"
                onClick={() => toggle(track)}
                aria-label={`${playing ? 'Stop' : 'Play preview of'} ${track.name}`}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition ${
                  playing ? 'bg-accent text-accent-fg' : 'border border-line bg-surface hover:bg-surface-2'
                }`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  {playing ? <rect x="5" y="5" width="14" height="14" rx="2" /> : <path d="M8 5v14l11-7z" />}
                </svg>
              </button>
              <span className="w-5 shrink-0 text-right text-sm text-muted">{track.number}</span>
              <span className={`min-w-0 flex-1 truncate ${playing ? 'font-semibold' : ''}`}>{track.name}</span>
              <span className="shrink-0 text-sm text-muted">{minutes(track.durationMs)}</span>
              {playing && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent"
                  style={{ transform: `scaleX(${progress})` }}
                />
              )}
            </li>
          )
        })}
      </ul>

      {tracks.length > limit && (
        <button
          type="button"
          onClick={() => setShowAll((s) => !s)}
          className="mt-2 text-sm font-semibold text-accent"
        >
          {showAll ? 'Show fewer tracks' : `Show all ${tracks.length} tracks`}
        </button>
      )}
      <p className="mt-3 text-xs text-muted">30-second previews from iTunes.</p>
    </div>
  )
}