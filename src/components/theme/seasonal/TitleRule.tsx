'use client'

import { Bloom, Holly } from './Glyphs'
import { useSeasonal } from './useSeasonal'

const GOLD_STROKE = { fill: 'none', stroke: 'var(--gold)', strokeWidth: 1.2, strokeLinecap: 'round' } as const

// Gold rule between a section heading and its link: lines fading out at both ends with a blossom (Tết) or holly (Giáng sinh)
// in the middle. Desktop/tablet adds cloud curls around the blossom. Takes no extra height.
export function TitleRule() {
  const art = useSeasonal()
  if (!art) return null
  const line = (dir: string) => ({
    flex: 1,
    minWidth: 0,
    height: 1,
    background: `linear-gradient(${dir}, rgba(176,134,62,0), var(--gold) 70%)`,
    opacity: 0.75,
  })
  return (
    <span aria-hidden="true" className="mx-0.5 flex min-w-0 flex-1 items-center gap-1.5 self-center md:mx-2">
      <span style={line('to right')} />
      {art.glyph === 'holly' ? (
        <>
          <span className="md:hidden">
            <Holly size={12} />
          </span>
          <span className="hidden md:block">
            <Holly size={16} />
          </span>
        </>
      ) : (
        <>
          <span className="md:hidden">
            <Bloom size={14} />
          </span>
          <svg className="hidden shrink-0 md:block" width="64" height="16" viewBox="0 0 64 16">
            <path d="M2 8h12c3 0 4-3 2-4.5-1.6-1.2-3.6.4-2.6 2" {...GOLD_STROKE} />
            <path d="M62 8H50c-3 0-4-3-2-4.5 1.6-1.2 3.6.4 2.6 2" {...GOLD_STROKE} />
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx={32 + 4.2 * Math.sin((a * Math.PI) / 180)} cy={8 - 4.2 * Math.cos((a * Math.PI) / 180)} r="3.1" fill="var(--accent)" opacity="0.85" />
            ))}
            <circle cx="32" cy="8" r="2" fill="var(--gold)" />
          </svg>
        </>
      )}
      <span style={line('to left')} />
    </span>
  )
}
