const COLORS = ['#2b47f5', '#c2255c', '#0b7285', '#d9480f', '#5f3dc4', '#2b8a3e', '#a61e4d', '#1864ab']

function hash(text) {
  let h = 0
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0
  return h
}

// The profile picture, or a coloured circle with the first letter when there isn't one.
export default function Avatar({ profile, size = 40, className = '' }) {
  const name = profile?.username || '?'

  if (profile?.avatar_url) {
    return (
      <img
        src={profile.avatar_url}
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className={`shrink-0 rounded-full object-cover ${className}`}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.44),
        background: COLORS[hash(name) % COLORS.length],
      }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold text-white ${className}`}
    >
      {(profile?.display_name || name).charAt(0).toUpperCase()}
    </span>
  )
}
