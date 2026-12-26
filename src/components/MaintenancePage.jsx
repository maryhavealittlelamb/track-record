import { useState } from 'react'
import Mascot from './Mascot'
import ThemeToggle from './ThemeToggle'
import { btnPrimary } from './ui'

// Shown to everyone while maintenance mode is on.
export default function MaintenancePage({ message, onRetry }) {
  const [checking, setChecking] = useState(false)

  async function retry() {
    setChecking(true)
    await onRetry()
    setChecking(false)
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center">
      <div className="absolute right-5 top-5">
        <ThemeToggle />
      </div>

      <Mascot mood="fixing" size={200} className="wobble text-fg" />

      <h1 className="mt-6 font-display text-4xl font-black tracking-tight sm:text-5xl">We're fixing things up.</h1>
      <p className="mt-3 max-w-md text-lg text-muted">
        Track Record is under maintenance right now. Please be patient, we'll be back soon.
      </p>

      {message && <p className="mt-5 max-w-md rounded-2xl border border-line bg-surface px-5 py-3">{message}</p>}

      <button type="button" onClick={retry} disabled={checking} className={`${btnPrimary} mt-8`}>
        {checking ? 'Checking…' : 'Check again'}
      </button>
      <p className="mt-5 text-sm text-muted">This page also checks again by itself every minute.</p>
    </div>
  )
}