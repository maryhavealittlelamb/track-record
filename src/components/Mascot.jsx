// "Spinny", the Track Record mascot: a little vinyl record in a hard hat.
// mood="fixing": cheerful, with a wrench.  mood="oops": startled, with a sweat drop.
export default function Mascot({ mood = 'fixing', size = 180, className = '' }) {
  const fixing = mood === 'fixing'

  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role="img"
      aria-label={fixing ? 'A little record wearing a hard hat, holding a wrench' : 'A startled little record'}
      className={className}
    >
      {/* shadow */}
      <ellipse cx="100" cy="188" rx="50" ry="7" fill="currentColor" opacity=".12" />

      {/* arms */}
      <path d="M32 116q-16 4-20 24" fill="none" stroke="#3b4358" strokeWidth="9" strokeLinecap="round" />
      <path d="M168 116q16 4 20 24" fill="none" stroke="#3b4358" strokeWidth="9" strokeLinecap="round" />
      <circle cx="12" cy="142" r="7" fill="#f4f4f1" stroke="#3b4358" strokeWidth="2" />
      <circle cx="188" cy="142" r="7" fill="#f4f4f1" stroke="#3b4358" strokeWidth="2" />

      {/* wrench in the right hand */}
      {fixing && (
        <g transform="rotate(-20 188 142)">
          <path d="M188 142V108" stroke="#9aa3b5" strokeWidth="8" strokeLinecap="round" />
          <path d="M178 96a10 10 0 1 1 20 0" fill="none" stroke="#9aa3b5" strokeWidth="8" strokeLinecap="round" />
        </g>
      )}

      {/* legs */}
      <path d="M78 170v12M122 170v12" stroke="#3b4358" strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="74" cy="184" rx="12" ry="5.5" fill="#2b47f5" />
      <ellipse cx="126" cy="184" rx="12" ry="5.5" fill="#2b47f5" />

      {/* the record */}
      <circle cx="100" cy="104" r="70" fill="#10121c" stroke="currentColor" strokeOpacity=".3" />
      <circle cx="100" cy="104" r="62" fill="none" stroke="#fff" strokeOpacity=".12" />
      <circle cx="100" cy="104" r="54" fill="none" stroke="#fff" strokeOpacity=".1" />
      <circle cx="100" cy="104" r="46" fill="none" stroke="#fff" strokeOpacity=".08" />
      <path
        d="M44 74A62 62 0 0 1 80 48"
        fill="none"
        stroke="#fff"
        strokeOpacity=".5"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* the face is the label */}
      <circle cx="100" cy="104" r="36" fill="#2b47f5" />
      {fixing ? (
        <>
          <path d="M80 98q7-9 14 0M106 98q7-9 14 0" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M90 113q10 10 20 0" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="88" cy="98" r="6.5" fill="#fff" />
          <circle cx="112" cy="98" r="6.5" fill="#fff" />
          <circle cx="89" cy="99" r="3" fill="#10121c" />
          <circle cx="111" cy="99" r="3" fill="#10121c" />
          <path d="M91 118q4-5 9 0t9 0" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M146 62c5 8 8 12 8 17a8 8 0 0 1-16 0c0-5 3-9 8-17z" fill="#7cc7ff" />
        </>
      )}
      <circle cx="78" cy="110" r="5" fill="#ff9ab8" opacity=".7" />
      <circle cx="122" cy="110" r="5" fill="#ff9ab8" opacity=".7" />

      {/* hard hat */}
      <path d="M64 46C64 14 136 14 136 46z" fill="#ffc233" />
      <rect x="95" y="20" width="10" height="26" rx="3" fill="#f59e0b" />
      <rect x="56" y="44" width="88" height="10" rx="5" fill="#f59e0b" />
    </svg>
  )
}