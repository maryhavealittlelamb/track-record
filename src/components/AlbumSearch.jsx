import { useState } from 'react'
import { searchAlbums } from '../lib/itunes'

export default function AlbumSearch({ onPick }) {
  const [term, setTerm] = useState('')
  const [results, setResults] = useState([])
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
      setError('Could not search right now. Try again.')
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
          placeholder="Search an album or artist..."
          className="flex-1 rounded-lg border border-neutral-300 px-4 py-2 outline-none focus:border-neutral-900"
        />
        <button className="rounded-lg bg-neutral-900 px-5 py-2 text-white">
          Search
        </button>
      </form>

      {loading && <p className="mt-4 text-neutral-500">Searching...</p>}
      {error && <p className="mt-4 text-red-600">{error}</p>}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {results.map((a) => (
          <button
            key={a.id}
            onClick={() => onPick(a)}
            className="text-left transition hover:-translate-y-1"
          >
            <img src={a.cover} alt={a.title} className="aspect-square w-full rounded-lg shadow" />
            <p className="mt-2 text-sm font-semibold leading-tight">{a.title}</p>
            <p className="text-xs text-neutral-500">
              {a.artist} {a.year && `· ${a.year}`}
            </p>
          </button>
        ))}
      </div>
    </div>
  )
}