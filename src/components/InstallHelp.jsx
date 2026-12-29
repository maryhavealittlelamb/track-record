import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { deviceKind } from '../lib/install'
import { btnPrimary } from './ui'

const STEPS = {
  ios: [
    'Open Track Record in Safari.',
    'Tap the Share button (the square with an arrow).',
    'Scroll down and choose "Add to Home Screen".',
  ],
  android: [
    'Open Track Record in Chrome.',
    'Tap the menu button (three dots).',
    'Choose "Install app" or "Add to Home screen".',
  ],
  desktop: [
    'Use Chrome or Edge.',
    'Click the install icon at the right end of the address bar, or open the menu.',
    'Choose "Install Track Record".',
  ],
}

// Shown when the browser can't open its install window by itself.
export default function InstallHelp({ onClose }) {
  const kind = deviceKind()

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Install Track Record"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-t-3xl border border-line bg-surface p-6 text-fg sm:rounded-3xl"
        style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
      >
        <h2 className="font-display text-2xl font-black">Install Track Record</h2>
        <p className="mt-1 text-sm text-muted">
          Add it to your {kind === 'desktop' ? 'computer' : 'home screen'} so it opens like an app.
        </p>
        <ol className="mt-4 list-decimal space-y-2 pl-5">
          {STEPS[kind].map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <button type="button" onClick={onClose} className={`${btnPrimary} mt-6 w-full`}>
          Got it
        </button>
      </div>
    </div>,
    document.body,
  )
}