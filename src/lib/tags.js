export const MAX_TAGS = 8
export const MAX_TAG_LENGTH = 24

// Ideas shown under the tag box. People can always type their own.
export const SUGGESTED_TAGS = [
  'late night',
  'rainy day',
  'road trip',
  'heartbreak',
  'feel good',
  'nostalgic',
  'melancholic',
  'energetic',
  'dreamy',
  'cozy',
  'lo-fi',
  'acoustic',
  'electronic',
  'guitar-driven',
  'synth',
  'instrumental',
  'experimental',
  'bass-heavy',
  'study',
  'workout',
  'party',
  'sleep',
  'headphones',
  'summer',
  'sunset drive',
  'comfort album',
  'underrated',
  'masterpiece',
  'grower',
  'debut',
  'concept album',
]

// "  #Late   Night, " -> "late night"
export function normalizeTag(raw) {
  return raw
    .replace(/[,#]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .slice(0, MAX_TAG_LENGTH)
    .trim()
}

const decadeOf = (year) => {
  const y = Number(year)
  return y >= 1900 && y <= 2100 ? `${Math.floor(y / 10) * 10}s` : null
}

// The album's own genre and decade come first, then the general ideas.
export function suggestionsFor(album) {
  const own = [album?.genre && normalizeTag(album.genre), decadeOf(album?.year)].filter(Boolean)
  return [...new Set([...own, ...SUGGESTED_TAGS])]
}