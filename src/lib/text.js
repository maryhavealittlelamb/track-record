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