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

const trackCache = new Map()

// The songs on an album that have a 30-second preview, in track order.
export async function lookupTracks(albumId) {
  const key = String(albumId)
  if (trackCache.has(key)) return trackCache.get(key)

  const res = await fetch(`https://itunes.apple.com/lookup?id=${encodeURIComponent(albumId)}&entity=song`)
  if (!res.ok) throw new Error('Could not load tracks')
  const data = await res.json()

  const tracks = (data.results || [])
    .filter((r) => r.wrapperType === 'track' && r.previewUrl)
    .map((r) => ({
      id: r.trackId,
      name: r.trackName,
      number: r.trackNumber,
      disc: r.discNumber || 1,
      durationMs: r.trackTimeMillis || 0,
      previewUrl: r.previewUrl,
    }))
    .sort((a, b) => a.disc - b.disc || a.number - b.number)

  trackCache.set(key, tracks)
  return tracks
}