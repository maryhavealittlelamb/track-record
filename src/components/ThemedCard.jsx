import { FONTS, getTheme } from '../lib/themes'

export default function ThemedCard({ theme, font, banner, children }) {
  const t = getTheme(theme)
  return (
    <div
      className="themed overflow-hidden rounded-2xl shadow-lg"
      style={{
        background: t.bg,
        color: t.text,
        fontFamily: FONTS[font] || FONTS.Sans,
        '--page-text': t.text,
      }}
    >
      {banner && <img src={banner} alt="" className="h-48 w-full object-cover" />}
      <div className="p-6 sm:p-8">{children}</div>
    </div>
  )
}