import { forwardRef } from 'react'

import { THEMES, FONTS } from '../lib/themes'
export { THEMES, FONTS }

// The story picture is 1080x1920. Instagram and Facebook draw their own buttons over the top and
// the bottom of a story, so the content stays inside a safe area: 250px free at the top, 340px at the bottom.
export const SAFE_TOP = 250
export const SAFE_BOTTOM = 340

const clamp = (lines) => ({
  display: '-webkit-box',
  WebkitLineClamp: lines,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
})

const StoryCard = forwardRef(function StoryCard({ review, excerpt, theme }, ref) {
  const t = THEMES[theme] || THEMES.Classic
  const { album, title, rating, mood } = review

  return (
    <div
      ref={ref}
      style={{
        width: 1080,
        height: 1920,
        background: t.bg,
        color: t.text,
        padding: `${SAFE_TOP}px 90px ${SAFE_BOTTOM}px`,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        fontFamily: FONTS[review.font] || FONTS.Sans,
        textAlign: 'center',
      }}
    >
      <p style={{ fontSize: 32, letterSpacing: 8, textTransform: 'uppercase', color: t.sub, margin: '0 0 36px' }}>
        Album Review
      </p>

      <img
        src={album.cover}
        alt=""
        crossOrigin="anonymous"
        style={{
          width: 520,
          height: 520,
          borderRadius: 24,
          objectFit: 'cover',
          boxShadow: '0 40px 80px rgba(0,0,0,0.35)',
        }}
      />

      <h1 style={{ fontSize: 58, lineHeight: 1.1, margin: '40px 0 8px', fontWeight: 800, ...clamp(2) }}>
        {album.title}
      </h1>
      <p style={{ fontSize: 38, color: t.sub, margin: 0, ...clamp(1) }}>
        {album.artist}
        {album.year ? ` · ${album.year}` : ''}
      </p>

      <div style={{ fontSize: 64, color: t.accent, marginTop: 24, letterSpacing: 8, lineHeight: 1 }}>
        {'★'.repeat(rating)}
        <span style={{ opacity: 0.25 }}>{'★'.repeat(5 - rating)}</span>
      </div>

      {mood && (
        <span
          style={{
            marginTop: 20,
            border: `3px solid ${t.accent}`,
            color: t.accent,
            borderRadius: 999,
            padding: '6px 30px',
            fontSize: 30,
          }}
        >
          {mood}
        </span>
      )}

      {(title || excerpt) && (
        <div style={{ marginTop: 28, maxWidth: 840 }}>
          {title && <p style={{ fontSize: 42, fontWeight: 700, margin: '0 0 12px', ...clamp(1) }}>{title}</p>}
          {excerpt && (
            <p style={{ fontSize: 32, lineHeight: 1.45, color: t.sub, margin: 0, ...clamp(3) }}>“{excerpt}”</p>
          )}
        </div>
      )}

      {review.username && (
        <p style={{ marginTop: 28, fontSize: 34, color: t.sub }}>@{review.username} · Track Record</p>
      )}
    </div>
  )
})

export default StoryCard