import { Link, NavLink, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useApp } from '../lib/AppContext'
import Logo from './Logo'
import Avatar from './Avatar'
import ThemeToggle from './ThemeToggle'
import { btnPrimary, btnSecondary, btnSmall } from './ui'

const pill = ({ isActive }) =>
  `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-fg text-bg' : 'border border-line bg-surface text-fg hover:bg-surface-2'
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

export default function Nav({ hideTabs = false }) {
  const { session, profile } = useApp()
  const navigate = useNavigate()

  async function logout() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const newReview = () => navigate(`/review/${crypto.randomUUID()}`)

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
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
          <div className="mx-auto flex max-w-md items-end px-2">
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