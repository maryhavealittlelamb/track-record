import { useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { createProfile, getMyProfile } from '../lib/social'
import { uploadAvatar } from '../lib/images'
import Avatar from '../components/Avatar'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import { btnPrimary, btnSecondary, btnGhost, inputCls } from '../components/ui'

export default function SetupProfile({ onDone }) {
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const fileRef = useRef(null)

  async function handlePhoto(e) {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      setAvatarUrl(await uploadAvatar(file))
    } catch (err) {
      setError('Could not upload that photo: ' + err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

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
      await createProfile({ username: name, displayName: displayName.trim(), avatarUrl })
      onDone(await getMyProfile())
    } catch (err) {
      setError(err.code === '23505' ? 'That username is taken. Try another.' : err.message)
      setBusy(false)
    }
  }

  const preview = { username: username || '?', display_name: displayName, avatar_url: avatarUrl }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-5 py-16">
      <div className="absolute right-5 top-5 flex items-center gap-2">
        <ThemeToggle />
        <button type="button" onClick={() => supabase.auth.signOut()} className={btnGhost}>
          Log out
        </button>
      </div>

      <div className="w-full max-w-sm">
        <Logo size={40} className="mb-10" />
        <h1 className="font-display text-4xl font-black tracking-tight">Pick a username</h1>
        <p className="mt-2 text-muted">This is how friends will find you. You can change your photo and name later.</p>

        <div className="mt-8 flex items-center gap-4">
          <Avatar profile={preview} size={84} />
          <div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className={`${btnSecondary} px-4 py-2`}
            >
              {uploading ? 'Uploading…' : avatarUrl ? 'Change photo' : 'Add a photo'}
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3">
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            aria-label="Username"
            autoCapitalize="none"
            className={inputCls}
          />
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Display name (optional)"
            aria-label="Display name"
            className={inputCls}
          />
          <button disabled={busy || uploading} className={`${btnPrimary} w-full py-3`}>
            {busy ? 'Saving…' : 'Continue'}
          </button>
        </form>
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-red-100 px-4 py-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
