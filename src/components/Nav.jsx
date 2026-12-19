import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { getMyProfile } from '../lib/social'

export default function Nav() {
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    getMyProfile().then(setProfile).catch(() => {})
  }, [])

  return (
    <nav className="mb-6 flex flex-wrap items-center gap-4 border-b pb-3 text-sm">
      <span className="font-bold">Track Record</span>
      <Link to="/">My reviews</Link>
      <Link to="/feed">Feed</Link>
      {profile && <Link to={`/u/${profile.username}`}>@{profile.username}</Link>}
      <button onClick={() => supabase.auth.signOut()} className="ml-auto text-neutral-500">
        Sign out
      </button>
    </nav>
  )
}