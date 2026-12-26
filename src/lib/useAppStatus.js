import { useCallback, useEffect, useState } from 'react'
import { getAppStatus } from './appStatus'

const BYPASS_KEY = 'track-record:bypass-maintenance'

// Opening the site with ?bypass=1 lets the owner look around while maintenance mode is on.
function bypassed() {
  try {
    if (new URLSearchParams(window.location.search).get('bypass') === '1') sessionStorage.setItem(BYPASS_KEY, '1')
    return sessionStorage.getItem(BYPASS_KEY) === '1'
  } catch {
    return false
  }
}

// Whether the site is in maintenance mode. Checked on load, every minute, and when you come back to the tab.
export function useAppStatus() {
  const [status, setStatus] = useState({ maintenance: false, message: '' })
  const recheck = useCallback(() => getAppStatus().then(setStatus), [])

  useEffect(() => {
    recheck()
    const timer = setInterval(recheck, 60_000)
    window.addEventListener('focus', recheck)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', recheck)
    }
  }, [recheck])

  return { ...status, bypass: bypassed(), recheck }
}