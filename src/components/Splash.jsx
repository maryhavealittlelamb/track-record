import { LogoMark } from './Logo'

export default function Splash({ label = 'Loading' }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-muted" role="status">
      <LogoMark size={56} spin className="text-fg" />
      <p className="text-sm">{label}…</p>
    </div>
  )
}
