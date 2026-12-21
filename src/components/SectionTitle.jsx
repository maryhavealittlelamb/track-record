// A small ruled heading for a block of the home page.
export default function SectionTitle({ children, right }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-line pb-2">
      <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">{children}</h2>
      {right}
    </div>
  )
}