import { useState } from 'react'
import { searchAlbums } from '../lib/itunes'
import { btnPrimary, inputCls } from './ui'

export default function AlbumSearch({ onPick }) {
  const [term, setTerm] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSearch(e) {
    e.preventDefault()
    if (!term.trim()) return
    setLoading(true)
    setError('')
    try {
      setResults(await searchAlbums(term))
    } catch {
      setError('Could not search right now. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Search an album or artist"
          aria-label="Search an album or artist"
          className={inputCls}
        />
        <button className={btnPrimary} disabled={loading}>
          {loading ? 'Searching…' : 'Search'}
        </button>
      </form>

      {error && <p className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>}
      {results?.length === 0 && <p className="mt-6 text-muted">No albums found. Try the artist's name.</p>}

      <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4">
        {results?.map((a) => (
          <button key={a.id} type="button" onClick={() => onPick(a)} className="group text-left">
            <img
              src={a.cover}
              alt=""
              className="aspect-square w-full rounded-lg shadow-md transition group-hover:-translate-y-1"
            />
            <p className="mt-2 text-sm font-semibold leading-tight">{a.title}</p>
            <p className="text-xs text-muted">
              {a.artist}
              {a.year && `, ${a.year}`}
            </p>
          </button>
        ))}
      </div>
    </div>
  )
}
