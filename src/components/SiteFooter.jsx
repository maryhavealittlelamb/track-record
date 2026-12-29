import { useState, useSyncExternalStore } from 'react'
import { Link, useLocation } from 'react-router-dom'
import InstallHelp from './InstallHelp'
import { canPromptInstall, isInstalled, promptInstall, subscribe } from '../lib/install'

const linkCls = 'underline decoration-line underline-offset-4 transition hover:text-fg'

// The small links at the bottom of every page.
export default function SiteFooter() {
  const location = useLocation()
  const canPrompt = useSyncExternalStore(subscribe, canPromptInstall)
  const [help, setHelp] = useState(false)

  async function install() {
    if (canPrompt) await promptInstall()
    else setHelp(true)
  }

  return (
    <footer className="mt-16 border-t border-line pb-2 pt-6 text-center text-sm text-muted">
      {!isInstalled() && (
        <>
          <button type="button" onClick={install} className={linkCls}>
            Install the app
          </button>
          <span aria-hidden="true" className="mx-3">
            ·
          </span>
        </>
      )}
      <Link to="/feedback" state={{ from: location.pathname }} className={linkCls}>
        Send feedback
      </Link>
      {help && <InstallHelp onClose={() => setHelp(false)} />}
    </footer>
  )
}