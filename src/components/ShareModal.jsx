import { useRef, useState } from 'react'
import { toBlob } from 'html-to-image'
import StoryCard, { THEMES } from './StoryCard'
import { blocksToExcerpt } from '../lib/text'
import { btnPrimary, btnSecondary } from './ui'

export default function ShareModal({ review, onClose }) {
  const cardRef = useRef(null)
  const [theme, setTheme] = useState(THEMES[review.theme] ? review.theme : 'Midnight')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const excerpt = blocksToExcerpt(review.content)
  const fileName = `${review.album.title.replace(/[^\w]+/g, '-')}-review.png`

  async function makeBlob() {
    // Run twice: the first pass warms up image loading, the second is the real capture.
    await toBlob(cardRef.current, { pixelRatio: 1, cacheBust: true })
    return toBlob(cardRef.current, { pixelRatio: 1, cacheBust: true })
  }

  function download(blob) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleDownload() {
    setBusy(true)
    setError('')
    try {
      download(await makeBlob())
    } catch {
      setError('Could not create the image. The album cover may be blocked from loading.')
    } finally {
      setBusy(false)
    }
  }

  async function handleShare() {
    setBusy(true)
    setError('')
    try {
      const blob = await makeBlob()
      const file = new File([blob], fileName, { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: review.album.title })
      } else {
        download(blob) // desktop browsers: fall back to a download
      }
    } catch (e) {
      if (e.name !== 'AbortError') setError('Sharing failed. Try Download instead.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Share to your story"
        onClick={(e) => e.stopPropagation()}
        className="max-h-full w-full max-w-md overflow-y-auto rounded-3xl border border-line bg-surface p-5 text-fg"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-black">Share to your story</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-2xl leading-none text-muted">×</button>
        </div>

        {/* Scaled preview: 1080x1920 shrunk to 270x480. The ref is on the unscaled card inside. */}
        <div className="mx-auto mt-4 overflow-hidden rounded-lg shadow" style={{ width: 270, height: 480 }}>
          <div style={{ transform: 'scale(0.25)', transformOrigin: 'top left', width: 1080, height: 1920 }}>
            <StoryCard ref={cardRef} review={review} excerpt={excerpt} theme={theme} />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {Object.keys(THEMES).map((name) => (
            <button
              key={name}
              onClick={() => setTheme(name)}
              aria-pressed={theme === name}
              className={`rounded-full border px-3 py-1 text-sm ${
                theme === name ? 'border-fg bg-fg text-bg' : 'border-line text-muted'
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        {review.link && (
          <button
            onClick={() => navigator.clipboard.writeText(review.link)}
            className={`${btnSecondary} mt-4 w-full`}
          >
            Copy review link (for a link sticker)
          </button>
        )}

        {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}

        <div className="mt-5 flex gap-2">
          <button
            onClick={handleShare}
            disabled={busy}
            className={`${btnPrimary} flex-1`}
          >
            {busy ? 'Working...' : 'Share'}
          </button>
          <button
            onClick={handleDownload}
            disabled={busy}
            className={`${btnSecondary} flex-1`}
          >
            Download
          </button>
        </div>
        <p className="mt-3 text-center text-xs text-muted">
          On your phone, Share opens the share sheet so you can pick Instagram or Facebook Stories.
        </p>
      </div>
    </div>
  )
}