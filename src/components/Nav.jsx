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

export default function Nav() {
  const { session, profile } = useApp()
  const navigate = useNavigate()

  async function logout() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
        <Logo size={34} />

        <nav aria-label="Main" className="ml-auto flex flex-wrap items-center gap-2">
          {session ? (
            <>
              <NavLink to="/" end className={pill}>
                Journal
              </NavLink>
              <NavLink to="/feed" className={pill}>
                Feed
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
      </div>
    </header>
  )
}
