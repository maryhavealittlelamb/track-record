// Installing the site like an app. Chrome and Edge announce when installing is possible, early in the page load,
// so this listens right away and keeps the offer until someone uses it.
let deferred = null
const listeners = new Set()
const notify = () => listeners.forEach((fn) => fn())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    notify()
  })
}

export const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export const canPromptInstall = () => deferred !== null

// True when the site is already running as an installed app.
export const isInstalled = () =>
  typeof window !== 'undefined' &&
  (!!window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true)

export const deviceKind = () => {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
  if (/iPad|iPhone|iPod/.test(ua)) return 'ios'
  if (/Android/i.test(ua)) return 'android'
  return 'desktop'
}

// Opens the browser's own install window. Returns 'accepted', 'dismissed' or 'unavailable'.
export async function promptInstall() {
  if (!deferred) return 'unavailable'
  const event = deferred
  deferred = null
  notify()
  event.prompt()
  const { outcome } = await event.userChoice
  return outcome
}