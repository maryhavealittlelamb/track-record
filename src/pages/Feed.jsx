import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Nav from '../components/Nav'
import { getFeed, searchProfiles } from '../lib/social'

export default function Feed() {
  const [items, setItems] = useState(null)
  const [q, setQ] = useState('')
  const [people, setPeople] = useState(null)

  useEffect(() => {
    getFeed().then(setItems).catch(() => setItems([]))
  }, [])

  async function handleSearch(e) {
    e.preventDefault()
    setPeople(await searchProfiles(q))
  }

  return (
    <div className="mx-auto max-w-3xl p-6">
      <Nav />

      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Find friends by username..."
          className="flex-1 rounded-lg border px-4 py-2 outline-none focus:border-neutral-900"
        />
        <button className="rounded-lg bg-neutral-900 px-5 py-2 text-white">Search</button>
      </form>

      {people && (
        <div className="mt-3 rounded-lg border p-3">
          {people.length === 0 && <p className="text-sm text-neutral-500">No one found.</p>}
          {people.map((p) => (
            <Link key={p.id} to={`/u/${p.username}`} className="block py-1">
              <span className="font-semibold">@{p.username}</span>{' '}
              <span className="text-sm text-neutral-500">{p.display_name}</span>
            </Link>
          ))}
        </div>
      )}

      <h2 className="mb-4 mt-8 text-xl font-bold">From people you follow</h2>
      {items === null && <p className="text-neutral-500">Loading...</p>}
      {items?.length === 0 && (
        <p className="text-neutral-500">
          Nothing here yet. Follow a friend, and their public reviews will show up.
        </p>
      )}

      <div className="space-y-4">
        {items?.map((r) => (
          <Link key={r.id} to={`/r/${r.id}`} className="flex gap-4 rounded-lg border p-3 hover:bg-neutral-50">
            <img src={r.album.cover} alt={r.album.title} className="h-24 w-24 rounded-lg" />
            <div>
              <p className="text-xs text-neutral-500">@{r.author?.username || 'unknown'}</p>
              <p className="font-semibold leading-tight">{r.title || r.album.title}</p>
              <p className="text-sm text-neutral-500">
                {r.album.artist} {r.mood && `· ${r.mood}`}
              </p>
              <p className="text-amber-400">{'★'.repeat(r.rating)}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}