import { useCallback, useState } from 'react'

const KEY = 'track-record:theme'

// The <html> class is the source of truth (index.html sets it before first paint).
const current = () => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')

export function useTheme() {
  const [theme, setTheme] = useState(current)

  const toggle = useCallback(() => {
    const next = current() === 'dark' ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', next === 'dark')
    try {
      localStorage.setItem(KEY, next)
    } catch {
      /* storage can be blocked; the choice just won't be remembered */
    }
    setTheme(next)
  }, [])

  return { theme, toggle }
}
