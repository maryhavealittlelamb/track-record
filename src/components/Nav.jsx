import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useApp } from '../lib/AppContext'
import { NOTIFICATIONS_SEEN, getUnreadCount } from '../lib/social'
import Logo from './Logo'
import Avatar from './Avatar'
import ThemeToggle from './ThemeToggle'
import { btnPrimary, btnSecondary, btnSmall, container } from './ui'

const pill = ({ isActive }) =>
  `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-fg text-bg' : 'border border-line bg-surface text-fg hover:bg-surface-2'
  }`

const bell = ({ isActive }) =>
  `relative inline-flex h-10 w-10 items-center justify-center rounded-full border transition ${
    isActive ? 'border-fg bg-fg text-bg' : 'border-line bg-surface text-fg hover:bg-surface-2'
  }`

const tab = ({ isActive }) =>
  `flex flex-1 flex-col items-center gap-1 py-2 text-xs font-semibold ${isActive ? 'text-accent' : 'text-muted'}`

const icon = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

const BellPaths = () => (
  <>
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.7 21a2 2 0 0 1-3.4 0" />
  </>
)

function Badge({ count }) {
  if (!count) return null
  return (
    <span
      aria-hidden="true"
      className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-fg"
    >
      {count > 9 ? '9+' : count}
    </span>
  )
}

export default function Nav({ hideTabs = false }) {
  const { session, profile } = useApp()
  const navigate = useNavigate()
  const myId = session?.user.id
  const [unread, setUnread] = useState(0)

  // New followers since you last looked. Checked on load and whenever you return to the tab.
  useEffect(() => {
    if (!myId) return
    const refresh = () => getUnreadCount().then(setUnread).catch(() => {})
    const markRead = () => setUnread(0)
    refresh()
    window.addEventListener('focus', refresh)
    window.addEventListener(NOTIFICATIONS_SEEN, markRead)
    return () => {
      window.removeEventListener('focus', refresh)
      window.removeEventListener(NOTIFICATIONS_SEEN, markRead)
    }
  }, [myId])

  async function logout() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const newReview = () => navigate(`/review/${crypto.randomUUID()}`)
  const bellLabel = unread ? `Notifications, ${unread} new` : 'Notifications'

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
        <div className={`${container} flex items-center gap-3 py-3`}>
          <Logo size={32} />

          {/* Desktop and tablet: pill buttons in the top bar */}
          <nav aria-label="Main" className="ml-auto hidden items-center gap-2 sm:flex">
            {session ? (
              <>
                <NavLink to="/" end className={pill}>
                  Home
                </NavLink>
                <NavLink to="/journal" className={pill}>
                  Journal
                </NavLink>
                {profile && (
                  <NavLink to={`/u/${profile.username}`} className={pill}>
                    <Avatar profile={profile} size={22} />
                    {profile.username}
                  </NavLink>
                )}
                <NavLink to="/notifications" aria-label={bellLabel} className={bell}>
                  <svg {...icon} width={20} height={20}>
                    <BellPaths />
                  </svg>
                  <Badge count={unread} />
                </NavLink>
                <ThemeToggle />
                <button type="button" onClick={logout} className={`${btnSecondary} ${btnSmall}`}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <ThemeToggle />
                <Link to="/login" className={`${btnPrimary} ${btnSmall}`}>
                  Log in
                </Link>
              </>
            )}
          </nav>

          {/* Phones: only the essentials up here; the main links move to the bottom bar */}
          <div className="ml-auto flex items-center gap-2 sm:hidden">
            <ThemeToggle />
            {session ? (
              <button type="button" onClick={logout} className={`${btnSecondary} ${btnSmall}`}>
                Log out
              </button>
            ) : (
              <Link to="/login" className={`${btnPrimary} ${btnSmall}`}>
                Log in
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Phones: a bottom tab bar, easy to reach with a thumb */}
      {session && !hideTabs && (
        <nav
          aria-label="Mobile"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 backdrop-blur sm:hidden"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="mx-auto flex max-w-md items-end px-1">
            <NavLink to="/" end className={tab}>
              <svg {...icon}>
                <path d="M3 11l9-8 9 8" />
                <path d="M5 10v10h14V10" />
              </svg>
              Home
            </NavLink>

            <NavLink to="/journal" className={tab}>
              <svg {...icon}>
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
              Journal
            </NavLink>

            <button
              type="button"
              onClick={newReview}
              aria-label="Write a new review"
              className="flex flex-1 flex-col items-center gap-1 py-2 text-xs font-semibold text-muted"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-accent-fg">
                <svg {...icon} width={16} height={16} strokeWidth={2.5}>
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
              New
            </button>

            <NavLink to="/notifications" aria-label={bellLabel} className={tab}>
              <span className="relative">
                <svg {...icon}>
                  <BellPaths />
                </svg>
                <Badge count={unread} />
              </span>
              Alerts
            </NavLink>

            {profile && (
              <NavLink to={`/u/${profile.username}`} className={tab}>
                <Avatar profile={profile} size={24} />
                Profile
              </NavLink>
            )}
          </div>
        </nav>
      )}
    </>
  )
}