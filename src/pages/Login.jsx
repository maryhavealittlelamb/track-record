import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Login() {
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    const { data, error } =
      mode === 'signin'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password })

    if (error) setMessage(error.message)
    else if (mode === 'signup' && !data.session) setMessage('Check your email to confirm your account, then sign in.')
    setBusy(false)
  }

  return (
    <div className="mx-auto mt-24 max-w-sm p-6">
      <h1 className="text-3xl font-bold">Album Journal</h1>
      <p className="mt-1 text-neutral-500">
        {mode === 'signin' ? 'Welcome back.' : 'Create your account.'}
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full rounded-lg border px-4 py-2 outline-none focus:border-neutral-900"
        />
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (6+ characters)"
          className="w-full rounded-lg border px-4 py-2 outline-none focus:border-neutral-900"
        />
        <button disabled={busy} className="w-full rounded-lg bg-neutral-900 py-2 text-white disabled:opacity-50">
          {busy ? 'Please wait...' : mode === 'signin' ? 'Sign in' : 'Sign up'}
        </button>
      </form>

      {message && <p className="mt-3 text-sm text-red-600">{message}</p>}

      <button
        onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
        className="mt-4 text-sm text-neutral-500 underline"
      >
        {mode === 'signin' ? "No account? Sign up" : 'Have an account? Sign in'}
      </button>
    </div>
  )
}