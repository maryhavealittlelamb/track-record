import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { toBlob } from 'html-to-image'
import StoryCard, { THEMES, SAFE_TOP, SAFE_BOTTOM } from './StoryCard'
import { blocksToExcerpt } from '../lib/text'
import { btnPrimary, btnSecondary } from './ui'

const isPhone = () => typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
const SCALE = 0.25 // the 1080x1920 picture is shown at 270x480

// Make a story picture and hand it to Instagram or Facebook.
// A website can't post into those apps by itself, so the phone's share sheet does the last step.
export default function ShareModal({ review, onClose }) {
  const cardRef = useRef(null)
  const [theme, setTheme] = useState(THEMES[review.theme] ? review.theme : 'Midnight')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [showSafe, setShowSafe] = useState(false)

  const excerpt = blocksToExcerpt(review.content, 200)
  const fileName = `${review.album.title.replace(/[^\w]+/g, '-')}-story.png`

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])

  async function makeBlob() {
    await document.fonts?.ready // make sure the review's font is loaded before taking the picture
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

  async function run(task) {
    setBusy(true)
    setError('')
    setNote('')
    try {
      await task()
    } catch (e) {
      if (e?.name !== 'AbortError') {
        setError(
          'Could not make the picture. The album cover may be blocked from loading. Try again, or pick another theme.',
        )
      }
    } finally {
      setBusy(false)
    }
  }

  // Main button: opens the share sheet with the picture, where you choose Instagram or Facebook, then Stories.
  const handleShare = () =>
    run(async () => {
      const blob = await makeBlob()
      const file = new File([blob], fileName, { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] })
      } else {
        download(blob)
        setNote(
          "This browser can't open a share sheet, so the picture was saved instead. Open Instagram or Facebook, choose Your story, and pick it from your gallery.",
        )
      }
    })

  const handleSave = () =>
    run(async () => {
      download(await makeBlob())
      setNote('Saved. Now open Instagram or Facebook, choose Your story, and pick the picture.')
    })

  function openInstagram() {
    setNote("If Instagram didn't open, open it yourself, choose Your story, and pick the saved picture.")
    window.location.href = 'instagram://story-camera'
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(review.link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError("Couldn't copy the link. Select it from the review page instead.")
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Share to your story"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-line bg-surface p-5 text-fg sm:rounded-3xl"
        style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-black">Share to your story</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-2xl leading-none text-muted">
            ×
          </button>
        </div>
        <p className="mt-1 text-sm text-muted">For Instagram and Facebook Stories.</p>

        {/* The 1080x1920 picture, shrunk. The ref is on the full-size card inside. */}
        <div
          className="relative mx-auto mt-4 overflow-hidden rounded-lg shadow"
          style={{ width: 1080 * SCALE, height: 1920 * SCALE }}
        >
          <div style={{ transform: `scale(${SCALE})`, transformOrigin: 'top left', width: 1080, height: 1920 }}>
            <StoryCard ref={cardRef} review={review} excerpt={excerpt} theme={theme} />
          </div>
          {showSafe && (
            <>
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 flex items-end justify-center bg-red-500/30 pb-1 text-[10px] font-semibold text-white"
                style={{ height: SAFE_TOP * SCALE }}
              >
                Instagram covers this
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 flex items-start justify-center bg-red-500/30 pt-1 text-[10px] font-semibold text-white"
                style={{ height: SAFE_BOTTOM * SCALE }}
              >
                and this (reply bar)
              </div>
            </>
          )}
        </div>

        <label className="mt-3 flex items-center justify-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={showSafe} onChange={(e) => setShowSafe(e.target.checked)} />
          Show the areas Instagram covers
        </label>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {Object.keys(THEMES).map((name) => (
            <button
              key={name}
              type="button"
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

        <button type="button" onClick={handleShare} disabled={busy} className={`${btnPrimary} mt-6 w-full py-3`}>
          {busy ? 'Making your picture…' : 'Share to a story'}
        </button>
        <p className="mt-2 text-center text-sm text-muted">
          Your phone's share sheet opens. Pick Instagram or Facebook, then choose <strong>Story</strong>.
        </p>

        <div className="mt-5 border-t border-line pt-4">
          <p className="mb-2 text-center text-sm font-semibold">Or do it in two steps</p>
          <div className="flex gap-2">
            <button type="button" onClick={handleSave} disabled={busy} className={`${btnSecondary} flex-1`}>
              1. Save picture
            </button>
            {isPhone() && (
              <button type="button" onClick={openInstagram} disabled={busy} className={`${btnSecondary} flex-1`}>
                2. Open Instagram
              </button>
            )}
          </div>
          {!isPhone() && (
            <p className="mt-2 text-center text-xs text-muted">
              On a computer, save the picture and send it to your phone, then add it to your story from there.
            </p>
          )}
        </div>

        {review.link && (
          <div className="mt-4">
            <button type="button" onClick={copyLink} className={`${btnSecondary} w-full`}>
              {copied ? 'Link copied ✓' : 'Copy review link'}
            </button>
            <p className="mt-2 text-center text-xs text-muted">
              In Instagram, tap the sticker button, choose Link, and paste it so people can open your review.
            </p>
          </div>
        )}

        {note && <p className="mt-4 rounded-xl bg-surface-2 px-4 py-3 text-sm">{note}</p>}
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-red-100 px-4 py-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200"
          >
            {error}
          </p>
        )}
      </div>
    </div>,
    document.body,
  )
}