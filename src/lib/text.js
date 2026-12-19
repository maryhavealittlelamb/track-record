// Turns BlockNote blocks into a short plain-text excerpt for the story card.
export function blocksToExcerpt(blocks = [], max = 260) {
  const lines = []
  for (const b of blocks) {
    if (!Array.isArray(b.content)) continue
    const text = b.content.map((c) => c.text || '').join('').trim()
    if (text) lines.push(text)
  }
  const full = lines.join(' ')
  return full.length > max ? full.slice(0, max).trimEnd() + '…' : full
}

// "5m ago", "3h ago", "2d ago", then a plain date.
export function timeAgo(iso) {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 86400 * 7) return `${Math.floor(seconds / 86400)}d ago`
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
