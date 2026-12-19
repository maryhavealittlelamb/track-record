import { Link } from 'react-router-dom'

// A vinyl record with a cobalt label. The outer ring keeps it visible on dark backgrounds.
export function LogoMark({ size = 36, spin = false, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={`${spin ? 'spin-slow' : ''} ${className}`}
    >
      <circle cx="32" cy="32" r="31" fill="#10121c" stroke="currentColor" strokeOpacity=".3" />
      <circle cx="32" cy="32" r="26" fill="none" stroke="#fff" strokeOpacity=".14" />
      <circle cx="32" cy="32" r="22" fill="none" stroke="#fff" strokeOpacity=".12" />
      <circle cx="32" cy="32" r="18.5" fill="none" stroke="#fff" strokeOpacity=".1" />
      <path
        d="M12 22A22 22 0 0 1 24 11"
        fill="none"
        stroke="#fff"
        strokeOpacity=".55"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="32" cy="32" r="12" fill="#2b47f5" />
      <circle cx="32" cy="32" r="2.4" fill="#f3f4f7" />
    </svg>
  )
}

export default function Logo({ to = '/', size = 36, className = '' }) {
  return (
    <Link
      to={to}
      aria-label="Track Record home"
      className={`inline-flex items-center gap-2.5 rounded-full text-fg ${className}`}
    >
      <LogoMark size={size} />
      <span
        className="font-display font-black leading-none tracking-tight"
        style={{ fontSize: Math.round(size * 0.62) }}
      >
        Track Record
      </span>
    </Link>
  )
}
