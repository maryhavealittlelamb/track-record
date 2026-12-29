import { useState } from 'react'
import { supabase } from '../lib/supabase'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import { btnPrimary, btnSecondary, inputCls } from '../components/ui'
import { Link } from 'react-router-dom'

// A large record turning slowly behind the headline.
function BigRecord({ className = ''}) {
  const rings = Array.from({ length: 21 }, (_, i) => 190 + i * 14)
  return (
    <svg
      viewBox="0 0 1000 1000"
      aria-hidden="true"
      className={`spin-slow pointer-events-none absolute ${className}`}
    >
      <circle cx="500" cy="500" r="490" fill="#0a0c18" />
      {rings.map((r, i) => (
        <circle key={r} cx="500" cy="500" r={r} fill="none" stroke="#fff" strokeOpacity={0.05 + (i % 3) * 0.025} />
      ))}
      <path d="M500 500L745 76A490 490 0 0 1 901 219Z" fill="#fff" fillOpacity=".06" />
      <path d="M500 500L255 924A490 490 0 0 1 99 781Z" fill="#fff" fillOpacity=".06" />
      <circle cx="500" cy="500" r="170" fill="#f3f4f7" />
      <circle cx="500" cy="500" r="150" fill="none" stroke="#2b47f5" strokeOpacity=".55" strokeWidth="3" />
      <circle cx="500" cy="500" r="80" fill="#2b47f5" />
      <circle cx="500" cy="500" r="15" fill="#0a0c18" />
    </svg>
  )
}

export default function Login() {
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)

  const signingIn = mode === 'signin'

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setMessage(null)
    const { data, error } = signingIn
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ 
        email, 
        password,
      options: {emailRedirectTo:'$ window.location.origin${window.location.pathname}'},
    })

    if (error) setMessage({ kind: 'error', text: error.message })
    else if (!signingIn && !data.session) {
      setMessage({ kind: 'info', text: 'Check your email to confirm your account, then log in.' })
    }
    setBusy(false)
  }

  function switchMode() {
    setMode(signingIn ? 'signup' : 'signin')
    setMessage(null)
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-[#2236d8] p-12 text-white dark:bg-[#0f1433] lg:flex lg:flex-col">
        <Logo size={40} className="relative z-10 !text-white" />
        <div className="relative z-10 mt-auto max-w-md pb-6">
          <h2 className="font-display text-5xl font-black leading-[1.05] tracking-tight">
            Every album you've loved, kept in your own words.
          </h2>
          <p className="mt-5 max-w-sm text-lg text-white/80">
            Write reviews that look the way the music feels, then share them with friends and on your stories.
          </p>
        </div>
        <BigRecord className="-bottom-[30%] -right-[30%] w-[92%]" />
      </aside>

      <main className="relative flex items-center justify-center px-5 py-8 sm:px-10 lg:py-16">
        <div className="absolute right-5 top-5 hidden lg:block">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-sm">
          {/* Phones and tablets: the same turning record, in a banner above the form */}
          <div className="relative mb-8 h-48 overflow-hidden rounded-3xl bg-[#2236d8] p-5 text-white dark:bg-[#0f1433] lg:hidden">
            <Logo size={34} className="relative z-10 !text-white" />
            <p className="relative z-10 mt-5 max-w-[14rem] font-display text-2xl font-black leading-tight tracking-tight">
              Every album you've loved, kept in your own words.
            </p>
            <BigRecord className="-bottom-24 -right-16 w-72" />

          <div className="absolute right-4 top-4 z-10">
            <ThemeToggle />
          </div>
        </div>

          <h1 className="font-display text-4xl font-black tracking-tight">
            {signingIn ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="mt-2 text-muted">
            {signingIn ? 'Log in to open your journal.' : 'It takes a minute. Then pick a username.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              aria-label="Email"
              autoComplete="email"
              className={inputCls}
            />

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (6+ characters)"
                aria-label="Password"
                autoComplete={signingIn ? 'current-password' : 'new-password'}
                className={`${inputCls} pr-20`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-3 py-1.5 text-sm font-semibold text-muted hover:bg-surface-2 hover:text-fg"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <button disabled={busy} className={`${btnPrimary} w-full py-3`}>
              {busy ? 'Please wait…' : signingIn ? 'Log in' : 'Create account'}
            </button>
          </form>

          {message && (
            <p
              role="alert"
              className={`mt-4 rounded-xl px-4 py-3 text-sm ${
                message.kind === 'error'
                  ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200'
                  : 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200'
              }`}
            >
              {message.text}
            </p>
          )}

          <div className="my-7 flex items-center gap-3 text-sm text-muted">
            <span className="h-px flex-1 bg-line" />
            {signingIn ? 'New to Track Record?' : 'Already have an account?'}
            <span className="h-px flex-1 bg-line" />
          </div>

          <button type="button" onClick={switchMode} className={`${btnSecondary} w-full border-2 border-fg py-3`}>
            {signingIn ? 'Create an account' : 'Log in instead'}
          </button>

          <p className="mt-8 text-center text-sm text-muted">
            <Link to="/feedback" state={{ from: '/login' }} className="underline decoration-line underline-offset-4 hover:text-fg">
              Send feedback
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
