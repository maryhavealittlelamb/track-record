import Nav from './Nav'

// The page frame: the top bar plus a centred column. Pass `wide` for grids.
export default function Layout({ children, wide = false }) {
  return (
    <div className="min-h-screen">
      <Nav />
      <main className={`mx-auto px-4 py-8 sm:px-6 ${wide ? 'max-w-5xl' : 'max-w-3xl'}`}>{children}</main>
    </div>
  )
}
