import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useSession } from './lib/useSession'
import { getMyProfile } from './lib/social'
import Home from './pages/Home'
import Editor from './pages/Editor'
import Login from './pages/Login'
import PublicReview from './pages/PublicReview'
import Feed from './pages/Feed'
import Profile from './pages/Profile'
import SetupProfile from './pages/SetupProfile'

export default function App() {
  const session = useSession()
  const [profile, setProfile] = useState(undefined)
  const userId = session?.user.id

  useEffect(() => {
    if (!userId) {
      setProfile(null)
      return
    }
    setProfile(undefined)
    getMyProfile().then(setProfile).catch(() => setProfile(null))
  }, [userId])

  if (session === undefined) return <p className="p-6 text-neutral-500">Loading...</p>

  // Wraps pages that need a login and a username.
  function guard(page) {
    if (!session) return <Navigate to="/login" />
    if (profile === undefined) return <p className="p-6 text-neutral-500">Loading...</p>
    if (!profile) return <SetupProfile onDone={setProfile} />
    return page
  }

  return (
    <Routes>
      <Route path="/r/:id" element={<PublicReview />} />
      <Route path="/u/:username" element={<Profile session={session} />} />
      <Route path="/login" element={session ? <Navigate to="/" /> : <Login />} />
      <Route path="/" element={guard(<Home />)} />
      <Route path="/feed" element={guard(<Feed />)} />
      <Route path="/review/:id" element={guard(<Editor />)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}