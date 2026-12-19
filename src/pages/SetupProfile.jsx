import { useState } from 'react'
import { createProfile, getMyProfile } from '../lib/social'

export default function SetupProfile({ onDone }) {
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const name = username.trim().toLowerCase()
    if (!/^[a-z0-9_]{3,20}$/.test(name)) {
      setError('Use 3 to 20 characters: letters, numbers, or underscores.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await createProfile(name, displayName.trim())
      onDone(await getMyProfile())
    } catch (err) {
      setError(err.code === '23505' ? 'That username is taken.' : err.message)
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto mt-24 max-w-sm p-6">
      <h1 className="text-3xl font-bold">Pick a username</h1>
      <p className="mt-1 text-neutral-500">This is how friends will find you on Track Record.</p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-3">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="username"
          className="w-full rounded-lg border px-4 py-2 outline-none focus:border-neutral-900"
        />
        <input
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Display name (optional)"
          className="w-full rounded-lg border px-4 py-2 outline-none focus:border-neutral-900"
        />
        <button disabled={busy} className="w-full rounded-lg bg-neutral-900 py-2 text-white disabled:opacity-50">
          {busy ? 'Saving...' : 'Continue'}
        </button>
      </form>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </div>
  )
}