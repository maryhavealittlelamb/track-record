import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useSession } from './lib/useSession'
import { getMyProfile } from './lib/social'
import { AppContext } from './lib/AppContext'
import { useAppStatus } from './lib/useAppStatus'
import Splash from './components/Splash'
import AlbumPage from './pages/AlbumPage'
import Home from './pages/Home'
import Login from './pages/Login'
import Journal from './pages/Journal'
import Profile from './pages/Profile'
import EditProfile from './pages/EditProfile'
import Notifications from './pages/Notifications'
import SetupProfile from './pages/SetupProfile'
import TagPage from './pages/TagPage'
import MaintenancePage from './components/MaintenancePage'
import Feedback from './pages/Feedback'

// The block editor is large, so these pages load only when opened.
const Editor = lazy(() => import('./pages/Editor'))
const PublicReview = lazy(() => import('./pages/PublicReview'))

export default function App() {
  const session = useSession()
  const appStatus = useAppStatus()
  const userId = session?.user.id
  const [loaded, setLoaded] = useState({ id: null, profile: null })

  useEffect(() => {
    if (!userId) return
    getMyProfile()
      .then((profile) => setLoaded({ id: userId, profile }))
      .catch(() => setLoaded({ id: userId, profile: null }))
  }, [userId])

  // undefined = still loading, null = signed out or no username yet, object = ready
  const profile = !userId ? null : loaded.id === userId ? loaded.profile : undefined
  const setProfile = useCallback((p) => setLoaded({ id: userId, profile: p }), [userId])

  const value = useMemo(() => ({ session, profile, setProfile }), [session, profile, setProfile])

  // Maintenance mode: everyone sees the "we're fixing things" page (add ?bypass=1 to the address to get past it).
  if (appStatus.maintenance && !appStatus.bypass) {
    return <MaintenancePage message={appStatus.message} onRetry={appStatus.recheck} />
  }

  if (session === undefined) return <Splash />

  // Wraps pages that need a login and a username.
  function guard(page) {
    if (!session) return <Navigate to="/login" replace />
    if (profile === undefined) return <Splash />
    if (!profile) return <SetupProfile onDone={setProfile} />
    return page
  }

  return (
    <AppContext.Provider value={value}>
      {appStatus.maintenance && appStatus.bypass && (
        <p className="bg-amber-400 px-4 py-1.5 text-center text-sm font-semibold text-black">
          Maintenance mode is ON. Only people who add ?bypass=1 to the address can see the site.
        </p>
      )}
      <Suspense fallback={<Splash />}>
        <Routes>
          <Route path="/r/:id" element={<PublicReview />} />
          <Route path="/u/:username" element={<Profile />} />
          <Route path="/album/:id" element={<AlbumPage />} />
          <Route path="/tag/:tag" element={<TagPage />} />
          <Route path="/login" element={session ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/" element={guard(<Home />)} />
          <Route path="/journal" element={guard(<Journal />)} />
          <Route path="/notifications" element={guard(<Notifications />)} />
          <Route path="/feed" element={<Navigate to="/" replace />} />
          <Route path="/review/:id" element={guard(<Editor />)} />
          <Route path="/settings/profile" element={guard(<EditProfile />)} />
          <Route path="*" element={<Navigate to="/" replace />} />
          <Route path="/feedback" element={<Feedback />} />
        </Routes>
      </Suspense>
    </AppContext.Provider>
  )
}
