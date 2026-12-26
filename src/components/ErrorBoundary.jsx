import { Component } from 'react'
import Mascot from './Mascot'

const RELOADED_AT = 'track-record:reloaded-at'

// After a new version of the site goes live, an old open tab can fail to load a page's code.
const isStaleVersion = (error) =>
  /dynamically imported module|importing a module script failed|ChunkLoadError/i.test(String(error?.message || error))

// If a page crashes, show a friendly screen (and the details, for whoever fixes it) instead of a blank page.
export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Track Record page error:', error, info?.componentStack)

    // An out-of-date tab fixes itself with one reload (but never loops).
    if (isStaleVersion(error)) {
      let last = 0
      try {
        last = Number(sessionStorage.getItem(RELOADED_AT) || 0)
      } catch {
        /* storage blocked: skip the automatic reload */
        last = Date.now()
      }
      if (Date.now() - last > 30_000) {
        try {
          sessionStorage.setItem(RELOADED_AT, String(Date.now()))
        } catch {
          return
        }
        window.location.reload()
      }
    }
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    const updated = isStaleVersion(error)

    return (
      <div role="alert" className="flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center text-fg">
        <Mascot mood={updated ? 'fixing' : 'oops'} size={190} className="wobble" />

        <h1 className="mt-6 font-display text-4xl font-black tracking-tight sm:text-5xl">
          {updated ? 'Track Record just got an update.' : 'Oops, something went wrong.'}
        </h1>
        <p className="mt-3 max-w-md text-lg text-muted">
          {updated
            ? 'Please reload to get the newest version.'
            : 'The website is being fixed. Please be patient, then try reloading in a moment.'}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-fg"
          >
            Reload the page
          </button>
          <a
            href="#/"
            onClick={() => this.setState({ error: null })}
            className="rounded-full border border-line bg-surface px-6 py-3 text-sm font-semibold"
          >
            Go to home
          </a>
        </div>

        <details className="mt-10 w-full max-w-lg text-left">
          <summary className="cursor-pointer text-sm text-muted">Technical details</summary>
          <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-xl bg-surface-2 p-4 text-sm">
            {String(error?.message || error)}
          </pre>
        </details>
      </div>
    )
  }
}