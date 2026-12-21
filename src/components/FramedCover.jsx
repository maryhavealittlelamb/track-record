import { useLayoutEffect, useRef, useState } from 'react'
import { FrameWrap } from './Frame'
import { frameRadius } from '../lib/frames'
import { getTheme } from '../lib/themes'

const DESIGN_WIDTH = 380 // the frame is drawn at this width, then shrunk to fit the card

// A small version of a review's frame and theme around its album cover, for journal cards.
export default function FramedCover({ frame, theme, src, alt = '' }) {
  const t = getTheme(theme)
  const outer = useRef(null)
  const [fit, setFit] = useState({ scale: 0.5, height: undefined })
  const framed = frame && frame !== 'None'

  useLayoutEffect(() => {
    const el = outer.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => {
      const scale = el.clientWidth / DESIGN_WIDTH
      const box = el.firstElementChild
      if (scale > 0 && box) setFit({ scale, height: box.offsetHeight * scale })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [framed])

  if (!framed) {
    return <img src={src} alt={alt} className="aspect-square w-full rounded-lg shadow-md" />
  }

  return (
    <div
      ref={outer}
      className="relative w-full"
      style={{ height: fit.height, aspectRatio: fit.height ? undefined : '5 / 6' }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: DESIGN_WIDTH,
          transform: `scale(${fit.scale})`,
          transformOrigin: 'top left',
        }}
      >
        <FrameWrap frame={frame} accent={t.accent}>
          <div className="shadow-lg" style={{ borderRadius: frameRadius(frame), background: t.bg, padding: 18 }}>
            <img src={src} alt={alt} className="block aspect-square w-full" style={{ borderRadius: 6 }} />
          </div>
        </FrameWrap>
      </div>
    </div>
  )
}