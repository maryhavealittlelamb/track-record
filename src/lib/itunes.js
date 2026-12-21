export async function searchAlbums(term) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=album&limit=12`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Search failed')
  const data = await res.json()
  return data.results.map((a) => ({
    id: a.collectionId,
    title: a.collectionName,
    artist: a.artistName,
    year: a.releaseDate?.slice(0, 4),
    genre: a.primaryGenreName,
    cover: a.artworkUrl100.replace('100x100bb', '600x600bb'),
  }))
}

// Fetches one album by its iTunes id (used when nobody has reviewed it yet).
export async function lookupAlbum(id) {
  const res = await fetch(`https://itunes.apple.com/lookup?id=${encodeURIComponent(id)}&entity=album`)
  if (!res.ok) return null
  const data = await res.json()
  const a = data.results?.find((r) => r.collectionId)
  if (!a) return null
  return {
    id: a.collectionId,
    title: a.collectionName,
    artist: a.artistName,
    year: a.releaseDate?.slice(0, 4),
    genre: a.primaryGenreName,
    cover: a.artworkUrl100.replace('100x100bb', '600x600bb'),
  }
}