// Decorative frames for a review, like the mats and borders of a museum piece or a journal page.

/* ---------- Small drawings ---------- */

function Butterfly({ c1, c2, size, style }) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={style}
    >
      <path d="M32 31C22 6 3 8 6 27c2 10 14 12 26 6z" fill={c1} />
      <path d="M32 31C42 6 61 8 58 27c-2 10-14 12-26 6z" fill={c1} />
      <path d="M32 35C21 37 9 44 15 56c6 7 15-6 17-16z" fill={c2} />
      <path d="M32 35C43 37 55 44 49 56c-6 7-15-6-17-16z" fill={c2} />
      <circle cx="17" cy="24" r="3.2" fill="#fff" fillOpacity=".7" />
      <circle cx="47" cy="24" r="3.2" fill="#fff" fillOpacity=".7" />
      <rect x="30.6" y="20" width="2.8" height="30" rx="1.4" fill="#2b2230" />
      <path
        d="M31 21c-2-6-5-8-8-9M33 21c2-6 5-8 8-9"
        fill="none"
        stroke="#2b2230"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

// A leafy vine that hugs the top-left corner; flipped for the other corners.
function Sprig({ size, flipX, flipY, style }) {
  const leaf = '#5b8a55'
  const dark = '#3f6a3c'
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{ transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`, ...style }}
    >
      <path d="M4 96C10 50 40 14 96 6" fill="none" stroke={dark} strokeWidth="2" strokeLinecap="round" />
      <g fill={leaf}>
        <ellipse cx="22" cy="62" rx="9" ry="4.5" transform="rotate(-60 22 62)" />
        <ellipse cx="34" cy="42" rx="9" ry="4.5" transform="rotate(-40 34 42)" />
        <ellipse cx="54" cy="25" rx="9" ry="4.5" transform="rotate(-22 54 25)" />
        <ellipse cx="76" cy="14" rx="8" ry="4" transform="rotate(-8 76 14)" />
      </g>
      <g fill={dark} fillOpacity=".75">
        <ellipse cx="12" cy="78" rx="8" ry="4" transform="rotate(25 12 78)" />
        <ellipse cx="26" cy="46" rx="8" ry="4" transform="rotate(30 26 46)" />
        <ellipse cx="44" cy="30" rx="8" ry="4" transform="rotate(35 44 30)" />
        <ellipse cx="66" cy="18" rx="7" ry="3.5" transform="rotate(40 66 18)" />
      </g>
      <circle cx="90" cy="8" r="3" fill="#d9486b" />
      <circle cx="8" cy="88" r="2.6" fill="#d9486b" />
    </svg>
  )
}

function Sparkle({ size, color, style }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={style}
    >
      <path d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0z" fill={color} />
    </svg>
  )
}

function GildedCorner({ style }) {
  return (
    <svg
      viewBox="0 0 40 40"
      width="34"
      height="34"
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={style}
    >
      <path d="M3 37V15A12 12 0 0 1 15 3H37" fill="none" stroke="#6b4600" strokeWidth="2" />
      <path d="M3 37V21A18 18 0 0 1 21 3H37" fill="none" stroke="#6b4600" strokeWidth="1" strokeOpacity=".6" />
      <circle cx="10" cy="10" r="3.2" fill="#6b4600" />
    </svg>
  )
}

function Heart({ size, color, style }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={style}
    >
      <path
        d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2.1 0 3.8 1.2 5.6 3.3C13.8 6.2 15.5 5 17.6 5 21 5 23.1 8.4 21.6 11.8 19.5 16.4 12 21 12 21z"
        fill={color}
      />
    </svg>
  )
}

function Record({ size, style }) {
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={style}
    >
      <circle cx="100" cy="100" r="99" fill="#08080e" stroke="#2c2f44" />
      {[86, 76, 66, 56, 46].map((r) => (
        <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#fff" strokeOpacity=".09" />
      ))}
      <path d="M100 100L168 36A99 99 0 0 1 188 70Z" fill="#fff" fillOpacity=".05" />
      <circle cx="100" cy="100" r="30" fill="#2b47f5" />
      <circle cx="100" cy="100" r="5" fill="#08080e" />
    </svg>
  )
}

function Moon({ style }) {
  return (
    <svg
      viewBox="0 0 40 40"
      width="46"
      height="46"
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={style}
    >
      <path d="M26 5a15 15 0 1 0 9 24A13 13 0 0 1 26 5z" fill="#ffe9a8" />
    </svg>
  )
}

/* ---------- The frames ---------- */

export function FrameWrap({ frame, accent = '#2b47f5', children }) {
  switch (frame) {
    case 'Gallery':
      return (
        <div
          className="relative"
          style={{
            padding: 'clamp(14px, 4vw, 26px)',
            background: '#f4efe6',
            border: '1px solid #cdc4b3',
            boxShadow:
              '0 14px 34px rgba(0,0,0,.22), inset 0 0 0 7px #fbf8f2, inset 0 0 0 8px #cdc4b3',
          }}
        >
          {children}
        </div>
      )

    case 'Gilded':
      return (
        <div
          className="relative"
          style={{
            padding: 'clamp(16px, 4vw, 26px)',
            borderRadius: 5,
            background:
              'linear-gradient(135deg,#f3dc7a 0%,#b8860b 22%,#fff0ad 46%,#b8860b 70%,#f3dc7a 100%)',
            boxShadow:
              '0 16px 40px rgba(0,0,0,.32), inset 0 0 0 2px rgba(107,70,0,.55), inset 0 0 0 9px rgba(255,238,160,.32)',
          }}
        >
          <GildedCorner style={{ top: 3, left: 3 }} />
          <GildedCorner style={{ top: 3, right: 3, transform: 'scaleX(-1)' }} />
          <GildedCorner style={{ bottom: 3, left: 3, transform: 'scaleY(-1)' }} />
          <GildedCorner style={{ bottom: 3, right: 3, transform: 'scale(-1,-1)' }} />
          {children}
        </div>
      )

    case 'Butterflies':
      return (
        <div
          className="relative"
          style={{
            padding: 'clamp(16px, 4vw, 26px)',
            borderRadius: 30,
            background: 'linear-gradient(145deg,#fde7f1,#e9e4ff 55%,#dff1ff)',
            border: '2px dashed rgba(190,90,150,.45)',
            boxShadow: '0 12px 30px rgba(120,80,160,.22)',
          }}
        >
          <Butterfly c1="#f472b6" c2="#c084fc" size={62} style={{ top: -22, left: -16, transform: 'rotate(-22deg)' }} />
          <Butterfly c1="#60a5fa" c2="#a78bfa" size={48} style={{ top: -16, right: -10, transform: 'rotate(24deg)' }} />
          <Butterfly c1="#fbbf24" c2="#fb7185" size={44} style={{ bottom: -14, left: 30, transform: 'rotate(14deg)' }} />
          <Butterfly c1="#34d399" c2="#60a5fa" size={56} style={{ bottom: -22, right: -14, transform: 'rotate(-18deg)' }} />
          <Butterfly c1="#c084fc" c2="#f472b6" size={34} style={{ top: '46%', left: -14, transform: 'rotate(-40deg)' }} />
          {children}
        </div>
      )

    case 'Botanical':
      return (
        <div
          className="relative"
          style={{
            padding: 'clamp(18px, 4.5vw, 30px)',
            background: '#f6f4ea',
            border: '1.5px solid #8fae86',
            boxShadow: '0 12px 30px rgba(40,70,40,.2), inset 0 0 0 6px #f6f4ea, inset 0 0 0 7px #b7cdb0',
          }}
        >
          <Sprig size={96} style={{ top: 2, left: 2 }} />
          <Sprig size={96} flipX style={{ top: 2, right: 2 }} />
          <Sprig size={96} flipY style={{ bottom: 2, left: 2 }} />
          <Sprig size={96} flipX flipY style={{ bottom: 2, right: 2 }} />
          {children}
        </div>
      )

    case 'Washi tape': {
      const tape = (a, b, s) => ({
        position: 'absolute',
        width: 104,
        height: 28,
        background: `repeating-linear-gradient(45deg, ${a} 0 9px, ${b} 9px 18px)`,
        boxShadow: '0 2px 5px rgba(0,0,0,.18)',
        opacity: 0.92,
        ...s,
      })
      return (
        <div
          className="relative"
          style={{
            padding: 'clamp(14px, 3.5vw, 22px)',
            background: '#fffdf6',
            borderRadius: 6,
            boxShadow: '0 12px 28px rgba(0,0,0,.22), inset 0 0 0 1px rgba(0,0,0,.06)',
          }}
        >
          <span aria-hidden="true" style={tape('#f9a8c0', '#ffe3ec', { top: -10, left: -22, transform: 'rotate(-38deg)' })} />
          <span aria-hidden="true" style={tape('#8fd5c0', '#e0f7ef', { top: -10, right: -22, transform: 'rotate(38deg)' })} />
          {children}
        </div>
      )
    }

    case 'Film strip': {
      const holes = {
        position: 'absolute',
        left: 14,
        right: 14,
        height: 14,
        background: 'repeating-linear-gradient(90deg, #f1f1ec 0 16px, transparent 16px 32px)',
        borderRadius: 2,
      }
      return (
        <div
          className="relative"
          style={{
            padding: '42px clamp(14px, 3.5vw, 22px)',
            background: '#131318',
            borderRadius: 4,
            boxShadow: '0 14px 34px rgba(0,0,0,.4)',
          }}
        >
          <span aria-hidden="true" style={{ ...holes, top: 14 }} />
          <span aria-hidden="true" style={{ ...holes, bottom: 14 }} />
          {children}
        </div>
      )
    }

    case 'Sparkles':
      return (
        <div
          className="relative"
          style={{
            padding: 'clamp(16px, 4vw, 26px)',
            borderRadius: 28,
            border: `2px solid ${accent}`,
            background: `color-mix(in srgb, ${accent} 10%, transparent)`,
          }}
        >
          <Sparkle size={34} color={accent} style={{ top: -16, left: -14 }} />
          <Sparkle size={20} color={accent} style={{ top: 10, left: 28 }} />
          <Sparkle size={26} color={accent} style={{ top: -12, right: 24 }} />
          <Sparkle size={36} color={accent} style={{ bottom: -16, right: -12 }} />
          <Sparkle size={18} color={accent} style={{ bottom: 12, left: -6 }} />
          <Sparkle size={22} color={accent} style={{ top: '48%', right: -12 }} />
          {children}
        </div>
      )

        case 'Polaroid':
      return (
        <div
          className="relative"
          style={{
            padding: 'clamp(14px, 3.5vw, 20px) clamp(14px, 3.5vw, 20px) clamp(46px, 10vw, 62px)',
            background: '#fdfdfb',
            boxShadow: '0 16px 32px rgba(0,0,0,.3), 0 2px 4px rgba(0,0,0,.14)',
          }}
        >
          {children}
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              bottom: 12,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: 'Caveat, cursive',
              fontSize: 24,
              color: '#555',
            }}
          >
            now playing ♪
          </span>
        </div>
      )

    case 'Vinyl':
      return (
        <div
          className="relative overflow-hidden"
          style={{
            padding: 'clamp(16px, 4vw, 26px)',
            borderRadius: 22,
            background: 'linear-gradient(145deg,#171a2b,#0b0c15)',
            boxShadow: '0 16px 36px rgba(0,0,0,.42)',
          }}
        >
          <Record size={250} style={{ top: -116, right: -116 }} />
          <Record size={210} style={{ bottom: -104, left: -104, transform: 'rotate(40deg)' }} />
          <div className="relative">{children}</div>
        </div>
      )

    case 'Postage stamp': {
      // Page-coloured dots bite into the paper's edge to make the perforation.
      const dots = {
        position: 'absolute',
        backgroundImage: 'radial-gradient(circle at 7px 7px, var(--bg) 4.5px, transparent 5px)',
        backgroundSize: '14px 14px',
      }
      return (
        <div
          className="relative"
          style={{
            padding: 'clamp(20px, 5vw, 30px)',
            background: '#fffdf6',
            boxShadow: 'inset 0 0 0 9px #fffdf6, inset 0 0 0 10px #d9cfb6',
          }}
        >
          <span aria-hidden="true" style={{ ...dots, top: -7, left: 0, right: 0, height: 14, backgroundRepeat: 'repeat-x' }} />
          <span aria-hidden="true" style={{ ...dots, bottom: -7, left: 0, right: 0, height: 14, backgroundRepeat: 'repeat-x' }} />
          <span aria-hidden="true" style={{ ...dots, left: -7, top: 0, bottom: 0, width: 14, backgroundRepeat: 'repeat-y' }} />
          <span aria-hidden="true" style={{ ...dots, right: -7, top: 0, bottom: 0, width: 14, backgroundRepeat: 'repeat-y' }} />
          {children}
        </div>
      )
    }

    case 'Ticket stub':
      return (
        <div
          className="relative"
          style={{
            padding: 'clamp(22px, 5vw, 32px) clamp(26px, 6.5vw, 42px)',
            background:
              'radial-gradient(circle at 0 50%, var(--bg) 16px, transparent 16.5px), radial-gradient(circle at 100% 50%, var(--bg) 16px, transparent 16.5px), #f2e2bf',
            outline: '2px dashed rgba(90,60,20,.38)',
            outlineOffset: -10,
          }}
        >
          {children}
        </div>
      )

    case 'Neon':
      return (
        <div
          className="relative"
          style={{
            padding: 'clamp(16px, 4vw, 24px)',
            borderRadius: 18,
            background: '#0a0a12',
            border: '2px solid #ff5ce1',
            boxShadow:
              '0 0 10px #ff5ce1, 0 0 30px rgba(255,92,225,.6), inset 0 0 14px rgba(255,92,225,.45), 0 0 64px rgba(0,229,255,.28)',
          }}
        >
          {children}
        </div>
      )

    case 'Candy stripe':
      return (
        <div
          className="relative"
          style={{
            padding: 'clamp(12px, 3vw, 18px)',
            borderRadius: 8,
            background: 'repeating-linear-gradient(45deg,#ff5d8f 0 14px,#fff7fa 14px 28px)',
            boxShadow: '0 12px 28px rgba(0,0,0,.2)',
          }}
        >
          {children}
        </div>
      )

    case 'Checkerboard':
      return (
        <div
          className="relative"
          style={{
            padding: 'clamp(14px, 3.5vw, 22px)',
            background: 'conic-gradient(#14141a 25%, #f4f4ef 0 50%, #14141a 0 75%, #f4f4ef 0) 0 0 / 32px 32px',
            boxShadow: '0 12px 30px rgba(0,0,0,.3)',
          }}
        >
          {children}
        </div>
      )

    case 'Night sky':
      return (
        <div
          className="relative"
          style={{
            padding: 'clamp(18px, 4.5vw, 28px)',
            borderRadius: 18,
            background: [
              'radial-gradient(1.5px 1.5px at 18px 22px, #fff 99%, transparent)',
              'radial-gradient(1px 1px at 70px 60px, #cfd8ff 99%, transparent)',
              'radial-gradient(2px 2px at 110px 28px, #fff 99%, transparent)',
              'radial-gradient(1px 1px at 40px 98px, #fff 99%, transparent)',
              'radial-gradient(1.5px 1.5px at 96px 110px, #ffe9a8 99%, transparent)',
              'linear-gradient(160deg,#101a4a,#1b1440 60%,#2a1650)',
            ].join(','),
            backgroundSize: '130px 130px, 130px 130px, 130px 130px, 130px 130px, 130px 130px, auto',
            boxShadow: '0 14px 34px rgba(10,10,60,.45)',
          }}
        >
          <Moon style={{ top: -8, right: 22 }} />
          {children}
        </div>
      )

    case 'Hearts':
      return (
        <div
          className="relative"
          style={{
            padding: 'clamp(16px, 4vw, 26px)',
            borderRadius: 26,
            background: '#fff0f5',
            border: '3px solid #ff7aa8',
            boxShadow: '0 12px 28px rgba(220,60,110,.25)',
          }}
        >
          <Heart size={38} color="#ff5c8a" style={{ top: -18, left: -12, transform: 'rotate(-18deg)' }} />
          <Heart size={24} color="#ff9ab8" style={{ top: -10, left: 30, transform: 'rotate(10deg)' }} />
          <Heart size={30} color="#f43f6e" style={{ top: -14, right: -10, transform: 'rotate(18deg)' }} />
          <Heart size={40} color="#ff7aa8" style={{ bottom: -18, right: 24, transform: 'rotate(-10deg)' }} />
          <Heart size={26} color="#ff5c8a" style={{ bottom: -10, left: -10, transform: 'rotate(22deg)' }} />
          <Heart size={20} color="#ffb3c8" style={{ top: '46%', right: -10, transform: 'rotate(-14deg)' }} />
          {children}
        </div>
      )

    default:
      return <div className="relative">{children}</div>
  }
}
