import { useEffect, useRef, useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { useCreateBlockNote } from '@blocknote/react'
import { BlockNoteView } from '@blocknote/mantine'
import '@blocknote/core/fonts/inter.css'
import '@blocknote/mantine/style.css'

import Layout from '../components/Layout'
import AlbumSearch from '../components/AlbumSearch'
import StarRating from '../components/StarRating'
import ShareModal from '../components/ShareModal'
import ThemedCard from '../components/ThemedCard'
import Splash from '../components/Splash'
import { btnPrimary, btnSecondary, btnGhost, selectCls } from '../components/ui'
import { THEMES, FONTS, getTheme } from '../lib/themes'
import { FRAME_NAMES } from '../lib/frames'
import { getReview, saveReview, publicLink } from '../lib/reviews'
import { uploadImage } from '../lib/images'
import { useApp } from '../lib/AppContext'

const MOODS = ['Chill', 'Hyped', 'Nostalgic', 'Heartbroken', 'Focused', 'Dreamy']

const VISIBILITY_HELP = {
  private: 'Only you can see this.',
  friends: 'People you follow who follow you back can see this.',
  public: 'Anyone with the link can read this.',
}

const blank = (id) => ({
  id,
  album: null,
  title: '',
  rating: 0,
  mood: '',
  content: [],
  is_public: false,
  friends_only: false,
  theme: 'Classic',
  font: 'Sans',
  frame: 'None',
  banner: '',
})

const chip = (active) =>
  `inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
    active ? 'border-fg bg-fg text-bg' : 'border-line bg-surface hover:bg-surface-2'
  }`

function Group({ label, children }) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold">{label}</p>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  )
}

function ReviewForm({ initial }) {
  const { profile } = useApp()
  const [album, setAlbum] = useState(initial.album)
  const [title, setTitle] = useState(initial.title)
  const [rating, setRating] = useState(initial.rating)
  const [mood, setMood] = useState(initial.mood)
  const [visibility, setVisibility] = useState(
    initial.is_public ? 'public' : initial.friends_only ? 'friends' : 'private',
  )
  const [theme, setTheme] = useState(initial.theme || 'Classic')
  const [font, setFont] = useState(initial.font || 'Sans')
  const [frame, setFrame] = useState(initial.frame || 'None')
  const [banner, setBanner] = useState(initial.banner || '')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showShare, setShowShare] = useState(false)
  const [dirty, setDirty] = useState(false)
  const firstRender = useRef(true)
  const coverInput = useRef(null)

  // Anything besides the editor body marks the review as changed.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    setDirty(true)
  }, [album, title, rating, mood, visibility, theme, font, frame, banner])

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

  const editor = useCreateBlockNote({
    initialContent: initial.content?.length ? initial.content : undefined,
    uploadFile: uploadImage,
  })

  const t = getTheme(theme)

  async function handleSave() {
    setSaving(true)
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
        frame,
        banner,
      })
      setDirty(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 1800)
    } catch (e) {
      alert('Could not save: ' + e.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleCover(e) {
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
    setTimeout(() => setCopied(false), 1800)
  }

  const confirmLeave = (e) => {
    if (dirty && !confirm('You have unsaved changes. Leave without saving?')) e.preventDefault()
  }

  if (!album) {
    return (
      <Layout wide>
        <Link to="/" onClick={confirmLeave} className="text-sm text-muted hover:text-fg">
          ← Back to journal
        </Link>
        <h1 className="mb-6 mt-3 font-display text-4xl font-black tracking-tight">Pick an album</h1>
        <AlbumSearch onPick={setAlbum} />
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/" onClick={confirmLeave} className="text-sm text-muted hover:text-fg">
          ← Back to journal
        </Link>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setAlbum(null)} className={btnGhost}>
            Change album
          </button>
          <button type="button" onClick={() => setShowShare(true)} className={btnSecondary}>
            Share
          </button>
          <button type="button" onClick={handleSave} disabled={saving} className={btnPrimary}>
            {saving ? 'Saving…' : saved ? 'Saved ✓' : dirty ? 'Save changes' : 'Save'}
          </button>
        </div>
      </div>

      <section aria-label="Customize this review" className="mt-5 space-y-5 rounded-2xl border border-line bg-surface p-5">
        <Group label="Theme">
          {Object.keys(THEMES).map((n) => (
            <button key={n} type="button" onClick={() => setTheme(n)} aria-pressed={theme === n} className={chip(theme === n)}>
              <span
                aria-hidden="true"
                className="h-4 w-4 rounded-full border border-black/20"
                style={{ background: THEMES[n].bg }}
              />
              {n}
            </button>
          ))}
        </Group>

        <Group label="Frame">
          {FRAME_NAMES.map((n) => (
            <button key={n} type="button" onClick={() => setFrame(n)} aria-pressed={frame === n} className={chip(frame === n)}>
              {n}
            </button>
          ))}
        </Group>

        <div className="flex flex-wrap gap-x-8 gap-y-5">
          <Group label="Font">
            <select value={font} onChange={(e) => setFont(e.target.value)} aria-label="Font" className={selectCls}>
              {Object.keys(FONTS).map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </Group>

          <Group label="Cover image">
            <button type="button" onClick={() => coverInput.current?.click()} disabled={uploading} className={chip(false)}>
              {uploading ? 'Uploading…' : banner ? 'Change cover' : 'Add cover'}
            </button>
            {banner && (
              <button type="button" onClick={() => setBanner('')} className={chip(false)}>
                Remove
              </button>
            )}
            <input ref={coverInput} type="file" accept="image/*" onChange={handleCover} className="hidden" />
          </Group>
        </div>

        <Group label="Who can see it">
          {['private', 'friends', 'public'].map((v) => (
            <button key={v} type="button" onClick={() => setVisibility(v)} aria-pressed={visibility === v} className={chip(visibility === v)}>
              {v[0].toUpperCase() + v.slice(1)}
            </button>
          ))}
          {visibility !== 'private' && (
            <button type="button" onClick={copyLink} className={chip(false)}>
              {copied ? 'Link copied ✓' : 'Copy link'}
            </button>
          )}
          <span className="basis-full text-sm text-muted">{VISIBILITY_HELP[visibility]}</span>
        </Group>
      </section>

      {/* The review itself, in its own theme and frame */}
      <div className="mt-6 py-3">
        <ThemedCard theme={theme} font={font} frame={frame} banner={banner}>
          <div className="flex flex-col gap-5 sm:flex-row">
            <img src={album.cover} alt={album.title} className="h-36 w-36 rounded-lg shadow-lg" />
            <div className="flex flex-col justify-end">
              <p className="text-sm" style={{ color: t.sub }}>
                {album.artist}
                {album.year && `, ${album.year}`}
                {album.genre && `, ${album.genre}`}
              </p>
              <h1 className="text-2xl font-bold">{album.title}</h1>
              <StarRating value={rating} onChange={setRating} />
            </div>
          </div>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your review a title…"
            aria-label="Review title"
            className="mt-8 w-full border-none bg-transparent text-3xl font-bold outline-none placeholder:opacity-40"
          />

          <div className="mt-3 flex flex-wrap gap-2">
            {MOODS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMood(mood === m ? '' : m)}
                aria-pressed={mood === m}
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
            <BlockNoteView editor={editor} onChange={() => setDirty(true)} theme={t.dark ? 'dark' : 'light'} />
          </div>
        </ThemedCard>
      </div>
      <p className="mt-2 text-xs text-muted">
        Tip: type "/" in the editor for headings, quotes, and images. Save before you share a link.
      </p>

      {showShare && (
        <ShareModal
          review={{
            album,
            title,
            rating,
            mood,
            theme,
            font,
            username: profile?.username,
            content: editor.document,
            link: visibility !== 'private' ? publicLink(initial.id) : null,
          }}
          onClose={() => setShowShare(false)}
        />
      )}
    </Layout>
  )
}

export default function Editor() {
  const { id } = useParams()
  const { session } = useApp()
  const [initial, setInitial] = useState(null)

  useEffect(() => {
    getReview(id)
      .then((r) => setInitial(r || blank(id)))
      .catch(() => setInitial(blank(id)))
  }, [id])

  if (!initial) return <Splash label="Opening review" />
  // Someone else's review opens in the reader, not the editor.
  if (initial.user_id && initial.user_id !== session?.user.id) return <Navigate to={`/r/${id}`} replace />
  return <ReviewForm initial={initial} />
}
