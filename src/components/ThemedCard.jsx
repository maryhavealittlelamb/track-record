import { FONTS, getTheme } from '../lib/themes'
import { FrameWrap } from './Frame'
import { frameRadius } from '../lib/frames'

// A review's own look: theme colours, font, optional cover image, and an optional decorative frame.
export default function ThemedCard({ theme, font, frame = 'None', banner, children }) {
  const t = getTheme(theme)
  return (
    <FrameWrap frame={frame} accent={t.accent}>
      <div
        className="themed overflow-hidden shadow-lg"
        style={{
          borderRadius: frameRadius(frame),
          background: t.bg,
          color: t.text,
          fontFamily: FONTS[font] || FONTS.Sans,
          '--page-text': t.text,
        }}
      >
        {banner && <img src={banner} alt="" className="h-48 w-full object-cover" />}
        <div className="p-6 sm:p-8">{children}</div>
      </div>
    </FrameWrap>
  )
}
