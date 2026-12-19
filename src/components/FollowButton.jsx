import { btnPrimary, btnSecondary, btnSmall } from './ui'

export default function FollowButton({ following, onToggle, className = '' }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={following}
      className={`${following ? btnSecondary : btnPrimary} ${btnSmall} ${className}`}
    >
      {following ? 'Following' : 'Follow'}
    </button>
  )
}
