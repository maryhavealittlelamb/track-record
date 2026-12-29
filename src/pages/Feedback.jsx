import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import Mascot from '../components/Mascot'
import { btnPrimary, btnSecondary, inputCls } from '../components/ui'
import { FEEDBACK_KINDS, MAX_FEEDBACK, sendFeedback } from '../lib/feedback'

export default function Feedback() {
  const navigate = useNavigate()
  const location = useLocation()
  const [kind, setKind] = useState('bug')
  const [message, setMessage] = useState('')
  const [contact, setContact] = useState('')
  const [trap, setTrap] = useState('') // a hidden box that only automatic spam fills in
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const current = FEEDBACK_KINDS.find((k) => k.id === kind)
  const ready = message.trim().length >= 3

  async function handleSubmit(e) {
    e.preventDefault()
    if (!ready || busy) return
    if (trap) return setSent(true) // looks like a bot: pretend it worked
    setBusy(true)
    setError('')
    try {
      await sendFeedback({ kind, message, contact, page: location.state?.from })
      setSent(true)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  function again() {
    setMessage('')
    setSent(false)
  }

  return (
    <Layout>
      <button
        type="button"
        onClick={() => navigate(-1)}
        aria-label="Go back"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-xl transition hover:bg-surface-2"
      >
        ←
      </button>

      <div className="mt-6 rounded-3xl border border-line bg-surface p-6 sm:p-8">
        {sent ? (
          <div className="flex flex-col items-center py-6 text-center" role="status">
            <Mascot mood="fixing" size={140} className="wobble text-fg" />
            <h1 className="mt-4 font-display text-3xl font-black tracking-tight">Thank you!</h1>
            <p className="mt-2 max-w-sm text-muted">Your message is on its way. I read every one.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={again} className={btnSecondary}>
                Send another
              </button>
              <Link to="/" className={btnPrimary}>
                Back to Track Record
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <h1 className="font-display text-3xl font-black tracking-tight">Tell me what you think.</h1>
            <p className="mt-2 text-muted">A bug, a missing feature, or just an idea. I read every message.</p>

            <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="What kind of message is it?">
              {FEEDBACK_KINDS.map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setKind(k.id)}
                  aria-pressed={kind === k.id}
                  className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                    kind === k.id ? 'bg-fg text-bg' : 'bg-surface-2 hover:bg-line'
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>

            <label className="mt-5 block">
              <span className="sr-only">Your message</span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={MAX_FEEDBACK}
                rows={7}
                placeholder={current.placeholder}
                className={`${inputCls} resize-y`}
              />
            </label>
            <p className="mt-1 text-right text-xs text-muted">
              {message.length}/{MAX_FEEDBACK}
            </p>

            <label className="mt-4 block">
              <span className="font-semibold">Want a reply?</span> <span className="text-muted">optional</span>
              <input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                maxLength={120}
                placeholder="email or @handle"
                autoComplete="email"
                className={`${inputCls} mt-2`}
              />
            </label>

            {/* Hidden from people. Automatic spam programs fill it in, and we ignore those messages. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Website
                <input value={trap} onChange={(e) => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-xl bg-red-100 px-4 py-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200"
              >
                {error}
              </p>
            )}

            <button disabled={!ready || busy} className={`${btnPrimary} mt-6 w-full py-3.5`}>
              {busy ? 'Sending…' : 'Send'}
            </button>
            <p className="mt-3 text-center text-xs text-muted">
              Along with your message, the page you were on and your browser type are sent, to help fix bugs. If you're
              logged in, your username is attached.
            </p>
          </form>
        )}
      </div>
    </Layout>
  )
}