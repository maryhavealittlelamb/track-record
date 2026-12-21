import Nav from './Nav'

// The page frame: the top bar plus a centred column. Pass `wide` for grids,
// and `hideTabs` on pages with their own bottom bar (like the editor).
export default function Layout({ children, wide = false, hideTabs = false }) {
  return (
    <div className="min-h-screen overflow-x-clip">
      <Nav hideTabs={hideTabs} />
      <main className={`mx-auto px-4 pb-28 pt-8 sm:px-6 sm:pb-10 ${wide ? 'max-w-5xl' : 'max-w-3xl'}`}>
        {children}
      </main>
    </div>
  )
}