import { useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useCreateBlockNote } from '@blocknote/react'
import { BlockNoteView } from '@blocknote/mantine'
import '@blocknote/core/fonts/inter.css'
import '@blocknote/mantine/style.css'

import AlbumSearch from '../components/AlbumSearch'
import StarRating from '../components/StarRating'
import ShareModal from '../components/ShareModal'
import ThemedCard from '../components/ThemedCard'
import { THEMES, FONTS, getTheme } from '../lib/themes'
import { getReview, saveReview, uploadImage, publicLink } from '../lib/reviews'
import { getMyProfile } from '../lib/social'

const MOODS = ['Chill', 'Hyped', 'Nostalgic', 'Heartbroken', 'Focused', 'Dreamy']

const blank = (id) => ({
  id, album: null, title: '', rating: 0, mood: '', content: [],
  is_public: false, friends_only: false, theme: 'Classic', font: 'Sans', banner: '',
})

function ReviewForm({ initial }) {
  const [album, setAlbum] = useState(initial.album)
  const [title, setTitle] = useState(initial.title)
  const [rating, setRating] = useState(initial.rating)
  const [mood, setMood] = useState(initial.mood)
  const [visibility, setVisibility] = useState(
    initial.is_public ? 'public' : initial.friends_only ? 'friends' : 'private'
  )
  const [theme, setTheme] = useState(initial.theme || 'Classic')
  const [font, setFont] = useState(initial.font || 'Sans')
  const [banner, setBanner] = useState(initial.banner || '')
  const [uploading, setUploading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showShare, setShowShare] = useState(false)
  const [username, setUsername] = useState('')

  const [dirty, setDirty] = useState(false)
  const firstRender = useRef(true)

// Anything besides the editor body marks the review as changed.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    setDirty(true)
  }, [title, rating, mood, visibility, theme, font, banner])

// Browser warning when closing or refreshing with unsaved changes.
  useEffect(() => {
    if (!dirty) return
    const warn = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  useEffect(() => {
    getMyProfile().then((p) => p && setUsername(p.username)).catch(() => {})
  }, [])

  const editor = useCreateBlockNote({
    initialContent: initial.content?.length ? initial.content : undefined,
    uploadFile: uploadImage,
  })

  const t = getTheme(theme)

  async function handleSave() {
    try {
      await saveReview({
        id: initial.id,
        album,
        title,
        rating,
        mood,
        content: editor.document,
        is_public: visibility === 'public',
        friends_only: visibility === 'friends',
        theme,
        font,
        banner,
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 1500)
    } catch (e) {
      alert('Could not save: ' + e.message)
    }
  }

  <BlockNoteView editor={editor} onChange={() => setDirty(true)} theme={t.dark ? 'dark' : 'light'} />

  async function handleBanner(e) {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    try {
      setBanner(await uploadImage(file))
    } catch (err) {
      alert('Upload failed: ' + err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  async function copyLink() {
    await navigator.clipboard.writeText(publicLink(initial.id))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (!album) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <Link to="/" className="text-sm text-neutral-500">← Back</Link>
        <h1 className="mb-6 mt-2 text-2xl font-bold">Pick an album</h1>
        <AlbumSearch onPick={setAlbum} />
      </div>
    )
  }

  const select = 'rounded-lg border bg-white px-3 py-1.5 text-sm'

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to="/" className="text-sm text-neutral-500">← Back</Link>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setAlbum(null)} className="rounded-lg border px-4 py-2 text-sm">Change album</button>
          <button onClick={() => setShowShare(true)} className="rounded-lg border px-4 py-2 text-sm">Share</button>
          <button onClick={handleSave} className="rounded-lg bg-neutral-900 px-5 py-2 text-sm text-white">
            {saved ? 'Saved ✓' : 'Save'}
          </button>
        </div>
      </div>

      {/* Customize panel */}
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-neutral-100 p-3 text-sm">
        <label className="flex items-center gap-2">
          Theme
          <select value={theme} onChange={(e) => setTheme(e.target.value)} className={select}>
            {Object.keys(THEMES).map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2">
          Font
          <select value={font} onChange={(e) => setFont(e.target.value)} className={select}>
            {Object.keys(FONTS).map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2">
          Visibility
          <select value={visibility} onChange={(e) => setVisibility(e.target.value)} className={select}>
            <option value="private">Private</option>
            <option value="friends">Friends (you follow each other)</option>
            <option value="public">Public</option>
          </select>
        </label>
        <label className="cursor-pointer rounded-lg border bg-white px-3 py-1.5">
          {uploading ? 'Uploading...' : banner ? 'Change cover' : 'Add cover'}
          <input type="file" accept="image/*" onChange={handleBanner} className="hidden" />
        </label>
        {banner && (
          <button onClick={() => setBanner('')} className="text-neutral-500 underline">Remove cover</button>
        )}
        {visibility !== 'private' && (
          <button onClick={copyLink} className="rounded-lg border bg-white px-3 py-1.5">
            {copied ? 'Copied ✓' : 'Copy link'}
          </button>
        )}
      </div>

      {/* The themed review page */}
      <div className="mt-5">
        <ThemedCard theme={theme} font={font} banner={banner}>
          <div className="flex flex-col gap-5 sm:flex-row">
            <img src={album.cover} alt={album.title} className="h-36 w-36 rounded-lg shadow-lg" />
            <div className="flex flex-col justify-end">
              <p className="text-sm" style={{ color: t.sub }}>
                {album.artist} · {album.year} · {album.genre}
              </p>
              <h1 className="text-2xl font-bold">{album.title}</h1>
              <StarRating value={rating} onChange={setRating} />
            </div>
          </div>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your review a title..."
            className="mt-8 w-full border-none bg-transparent text-3xl font-bold outline-none placeholder:opacity-40"
          />

          <div className="mt-3 flex flex-wrap gap-2">
            {MOODS.map((m) => (
              <button
                key={m}
                onClick={() => setMood(mood === m ? '' : m)}
                className="rounded-full border px-3 py-1 text-sm"
                style={
                  mood === m
                    ? { background: t.accent, borderColor: t.accent, color: '#111' }
                    : { borderColor: t.sub, color: t.sub }
                }
              >
                {m}
              </button>
            ))}
          </div>

          <div className="mt-6 min-h-[300px] py-2">
            <BlockNoteView editor={editor} theme={t.dark ? 'dark' : 'light'} />
          </div>
        </ThemedCard>
      </div>
      <p className="mt-2 text-xs text-neutral-400">
        Tip: type "/" in the editor for headings, quotes, and images. Save before sharing a link.
      </p>

      {showShare && (
        <ShareModal
          review={{
            album, title, rating, mood, theme, font, username,
            content: editor.document,
            link: visibility !== 'private' ? publicLink(initial.id) : null,
          }}
          onClose={() => setShowShare(false)}
        />
      )}
    </div>
  )
}

export default function Editor() {
  const { id } = useParams()
  const [initial, setInitial] = useState(null)

  useEffect(() => {
    getReview(id)
      .then((r) => setInitial(r || blank(id)))
      .catch(() => setInitial(blank(id)))
  }, [id])

  if (!initial) return <p className="p-6 text-neutral-500">Loading...</p>
  return <ReviewForm initial={initial} />
}