import { Routes, Route, Navigate } from 'react-router-dom'
import { useSession } from './lib/useSession'
import Home from './pages/Home'
import Editor from './pages/Editor'
import Login from './pages/Login'
import PublicReview from './pages/PublicReview'

export default function App() {
  const session = useSession()
  if (session === undefined) return <p className="p-6 text-neutral-500">Loading...</p>

  return (
    <Routes>
      <Route path="/r/:id" element={<PublicReview />} />
      <Route path="/login" element={session ? <Navigate to="/" /> : <Login />} />
      <Route path="/" element={session ? <Home /> : <Navigate to="/login" />} />
      <Route path="/review/:id" element={session ? <Editor /> : <Navigate to="/login" />} />
    </Routes>
  )
}