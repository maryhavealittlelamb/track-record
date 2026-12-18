import { forwardRef } from 'react'

export const THEMES = {
  Midnight: { bg: 'linear-gradient(160deg,#0f0c29,#302b63,#24243e)', text: '#ffffff', sub: '#b8b8d1', accent: '#fbbf24' },
  Cream: { bg: '#f5efe6', text: '#1f1a17', sub: '#7a6f66', accent: '#d97706' },
  Sunset: { bg: 'linear-gradient(160deg,#ff9966,#ff5e62)', text: '#ffffff', sub: '#ffe3d9', accent: '#fff3b0' },
  Forest: { bg: 'linear-gradient(160deg,#134e4a,#064e3b)', text: '#ecfdf5', sub: '#a7c4bc', accent: '#fde68a' },
}

const StoryCard = forwardRef(function StoryCard({ review, excerpt, theme }, ref) {
  const t = THEMES[theme] || THEMES.Midnight
  const { album, title, rating, mood } = review

  return (
    <div
      ref={ref}
      style={{
        width: 1080,
        height: 1920,
        background: t.bg,
        color: t.text,
        padding: '140px 90px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
        textAlign: 'center',
      }}
    >
      <p style={{ fontSize: 34, letterSpacing: 8, textTransform: 'uppercase', color: t.sub, margin: 0 }}>
        Album Review
      </p>

      <img
        src={album.cover}
        alt=""
        crossOrigin="anonymous"
        style={{
          width: 800,
          height: 800,
          borderRadius: 24,
          marginTop: 70,
          objectFit: 'cover',
          boxShadow: '0 40px 80px rgba(0,0,0,0.35)',
        }}
      />

      <h1 style={{ fontSize: 72, lineHeight: 1.1, margin: '70px 0 12px', fontWeight: 800 }}>
        {album.title}
      </h1>
      <p style={{ fontSize: 42, color: t.sub, margin: 0 }}>
        {album.artist}
        {album.year ? ` · ${album.year}` : ''}
      </p>

      <div style={{ fontSize: 80, color: t.accent, marginTop: 40, letterSpacing: 8 }}>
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
            padding: '8px 32px',
            fontSize: 34,
          }}
        >
          {mood}
        </span>
      )}

      {(title || excerpt) && (
        <div style={{ marginTop: 60, maxWidth: 840 }}>
          {title && <p style={{ fontSize: 46, fontWeight: 700, margin: '0 0 16px' }}>{title}</p>}
          {excerpt && (
            <p style={{ fontSize: 38, lineHeight: 1.45, color: t.sub, margin: 0 }}>“{excerpt}”</p>
          )}
        </div>
      )}
    </div>
  )
})

export default StoryCard