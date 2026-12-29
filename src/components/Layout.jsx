import Nav from './Nav'
import SiteFooter from './SiteFooter'
import { container } from './ui'

// The page frame: the top bar plus the page. Pass `wide` for pages that use the whole screen
// (home, journal, profiles); other pages keep a readable centred column. `hideTabs` is for pages
// with their own bottom bar (like the editor). The extra bottom space on phones keeps content
// clear of the bottom tab bar.
export default function Layout({ children, wide = false, hideTabs = false }) {
  return (
    <div className="min-h-screen overflow-x-clip">
      <Nav hideTabs={hideTabs} />
      <main className={`${container} pb-28 pt-8 sm:pb-10`}>
        {wide ? children : <div className="mx-auto max-w-3xl">{children}</div>}
        <SiteFooter />
      </main>
    </div>
  )
}