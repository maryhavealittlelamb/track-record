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