import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useCreateBlockNote } from '@blocknote/react'
import { BlockNoteView } from '@blocknote/mantine'
import '@blocknote/core/fonts/inter.css'
import '@blocknote/mantine/style.css'

import AlbumSearch from '../components/AlbumSearch'
import StarRating from '../components/StarRating'
import ShareModal from '../components/ShareModal'
import { getReview, saveReview, uploadImage, publicLink } from '../lib/reviews'

const MOODS = ['Chill', 'Hyped', 'Nostalgic', 'Heartbroken', 'Focused', 'Dreamy']

function ReviewForm({ initial }) {
  const navigate = useNavigate()
  const [album, setAlbum] = useState(initial.album)
  const [title, setTitle] = useState(initial.title)
  const [rating, setRating] = useState(initial.rating)
  const [mood, setMood] = useState(initial.mood)
  const [saved, setSaved] = useState(false)
  const [showShare, setShowShare] = useState(false)
  const [isPublic, setIsPublic] = useState(initial.is_public)
  const [copied, setCopied] = useState(false)

  const editor = useCreateBlockNote({
    initialContent: initial.content?.length ? initial.content : undefined,
    uploadFile: uploadImage,
  })

  async function handleSave() {
  try {
    await saveReview({
      id: initial.id,
      album,
      title,
      rating,
      mood,
      content: editor.document,
      is_public: isPublic,
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  } catch (e) {
    alert('Could not save: ' + e.message)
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

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="flex items-center justify-between">
        <Link to="/" className="text-sm text-neutral-500">← Back</Link>
        <div className="flex gap-2">
          <button onClick={() => setAlbum(null)} className="rounded-lg border px-4 py-2 text-sm">
            Change album
          </button>
          <button onClick={() => setShowShare(true)} className="rounded-lg border px-4 py-2 text-sm">
            Share
          </button>
          <button onClick={handleSave} className="rounded-lg bg-neutral-900 px-5 py-2 text-sm text-white">
            {saved ? 'Saved ✓' : 'Save'}
          </button>
        </div>
      </div>

      <div className="mt-6 flex gap-5">
        <img src={album.cover} alt={album.title} className="h-40 w-40 rounded-lg shadow-lg" />
        <div className="flex flex-col justify-end">
          <p className="text-sm text-neutral-500">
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
        className="mt-8 w-full border-none text-3xl font-bold outline-none placeholder:text-neutral-300"
      />

      <div className="mt-3 flex flex-wrap gap-2">
        {MOODS.map((m) => (
          <button
            key={m}
            onClick={() => setMood(mood === m ? '' : m)}
            className={`rounded-full border px-3 py-1 text-sm ${
              mood === m ? 'bg-neutral-900 text-white' : 'text-neutral-600'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3 text-sm">
        <label className="flex items-center gap-2">
            <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
            Public (anyone with the link can read it)
        </label>
        {isPublic && (
            <button onClick={copyLink} className="rounded-lg border px-3 py-1">
                {copied ? 'Copied ✓' : 'Copy link'}
            </button>
        )}
      </div>

      <div className="mt-6 min-h-[300px] rounded-lg border border-neutral-200 py-4">
        <BlockNoteView editor={editor} theme="light" />
      </div>
      <p className="mt-2 text-xs text-neutral-400">
        Tip: type "/" in the editor for headings, quotes, and images.
      </p>

      {showShare && (
        <ShareModal
          review={{ album, title, rating, mood, content: editor.document }}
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
      .then((r) => setInitial(r || { id, album: null, title: '', rating: 0, mood: '', content: [], is_public: false }))
      .catch(() => setInitial({ id, album: null, title: '', rating: 0, mood: '', content: [], is_public: false }))
  }, [id])

  if (!initial) return <p className="p-6 text-neutral-500">Loading...</p>
  return <ReviewForm initial={initial} />
}