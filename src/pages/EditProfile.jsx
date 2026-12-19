import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import Avatar from '../components/Avatar'
import { btnPrimary, btnSecondary, inputCls } from '../components/ui'
import { useApp } from '../lib/AppContext'
import { getMyProfile, updateProfile } from '../lib/social'
import { uploadAvatar } from '../lib/images'

export default function EditProfile() {
  const { profile, setProfile } = useApp()
  const navigate = useNavigate()
  const [displayName, setDisplayName] = useState(profile.display_name || '')
  const [bio, setBio] = useState(profile.bio || '')
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || '')
  const [uploading, setUploading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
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

  async function handleSave(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await updateProfile({ displayName: displayName.trim(), bio: bio.trim(), avatarUrl })
      setProfile(await getMyProfile())
      navigate(`/u/${profile.username}`)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  const preview = { ...profile, display_name: displayName, avatar_url: avatarUrl }

  return (
    <Layout>
      <h1 className="font-display text-4xl font-black tracking-tight">Edit profile</h1>

      <form onSubmit={handleSave} className="mt-8 max-w-md space-y-5">
        <div className="flex items-center gap-5">
          <Avatar profile={preview} size={96} />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className={btnSecondary}>
              {uploading ? 'Uploading…' : 'Change photo'}
            </button>
            {avatarUrl && (
              <button type="button" onClick={() => setAvatarUrl('')} className={btnSecondary}>
                Remove
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Username</span>
          <input value={profile.username} disabled className={`${inputCls} opacity-60`} />
          <span className="mt-1 block text-xs text-muted">Usernames can't be changed.</span>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Display name</span>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={40}
            className={inputCls}
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Bio</span>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={160}
            rows={3}
            placeholder="Favourite genre, the album you play on repeat…"
            className={inputCls}
          />
          <span className="mt-1 block text-right text-xs text-muted">{bio.length}/160</span>
        </label>

        {error && (
          <p role="alert" className="rounded-xl bg-red-100 px-4 py-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
            {error}
          </p>
        )}

        <div className="flex gap-2">
          <button disabled={busy || uploading} className={btnPrimary}>
            {busy ? 'Saving…' : 'Save changes'}
          </button>
          <Link to={`/u/${profile.username}`} className={btnSecondary}>
            Cancel
          </Link>
        </div>
      </form>
    </Layout>
  )
}
