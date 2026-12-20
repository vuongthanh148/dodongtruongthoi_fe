'use client'

import { useSeasonal } from './useSeasonal'

// Peach blossom (Tết) and holly sprig (Giáng sinh): small flat marks used for list bullets and title rules.
export function Bloom({ size = 12 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 14 14" className="shrink-0">
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={7 + 3.4 * Math.sin((a * Math.PI) / 180)} cy={7 - 3.4 * Math.cos((a * Math.PI) / 180)} r="2.7" fill="var(--accent)" opacity="0.85" />
      ))}
      <circle cx="7" cy="7" r="1.6" fill="var(--gold)" />
    </svg>
  )
}

export function Holly({ size = 14 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size * 1.6} height={size} viewBox="0 0 32 20" className="shrink-0">
      <path d="M16 11c-3-5-8-7-14-5 2 1 2 3 1 4 2 0 3 1 3 3 2-1 4-1 5 1 1-2 3-2 5-3z" fill="#4f8a62" />
      <path d="M16 11c3-5 8-7 14-5-2 1-2 3-1 4-2 0-3 1-3 3-2-1-4-1-5 1-1-2-3-2-5-3z" fill="#6aa07a" />
      <circle cx="13.6" cy="12.6" r="2.9" fill="var(--accent)" />
      <circle cx="18.6" cy="12.8" r="2.9" fill="var(--accent)" />
      <circle cx="16.1" cy="9.4" r="2.9" fill="var(--accent)" />
      <circle cx="15.2" cy="8.5" r="0.9" fill="#e08a80" />
    </svg>
  )
}

/** The active theme's glyph, or nothing for other themes. `holly` is the size passed for holly; `bloom` for the blossom. */
export function SeasonGlyph({ bloom = 13, holly = 8 }: { bloom?: number; holly?: number }) {
  const art = useSeasonal()
  if (!art) return null
  return art.glyph === 'holly' ? <Holly size={holly} /> : <Bloom size={bloom} />
}
