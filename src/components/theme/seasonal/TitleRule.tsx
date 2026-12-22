'use client'

import { Holly } from './Glyphs'
import type { SeasonalArt } from '@/lib/seasonal'

const GOLD_STROKE = { fill: 'none', stroke: 'var(--gold)', strokeWidth: 1.2, strokeLinecap: 'round' } as const

/** Gold hairline that fades in toward the glyph (or toward the link on a phone). `dir` is a CSS gradient direction. */
export function RuleLine({ dir, className = '' }: { dir: 'to right' | 'to left'; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`min-w-0 flex-1 self-center ${className}`}
      style={{
        height: 1,
        background: `linear-gradient(${dir}, rgba(176,134,62,0), var(--gold) 70%)`,
        opacity: 0.75,
      }}
    />
  )
}

/** Centre ornament of a section title: blossom with curls (Tết) or holly (Giáng sinh). Tablet and desktop only. */
export function RuleGlyph({ art }: { art: SeasonalArt }) {
  return (
    <span aria-hidden="true" data-rule-glyph="" className="hidden self-center md:flex">
      {art.glyph === 'holly' ? (
        <Holly size={16} />
      ) : (
        <svg width="64" height="16" viewBox="0 0 64 16" className="shrink-0">
          <path d="M2 8h12c3 0 4-3 2-4.5-1.6-1.2-3.6.4-2.6 2" {...GOLD_STROKE} />
          <path d="M62 8H50c-3 0-4-3-2-4.5 1.6-1.2 3.6.4 2.6 2" {...GOLD_STROKE} />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={32 + 4.2 * Math.sin((a * Math.PI) / 180)} cy={8 - 4.2 * Math.cos((a * Math.PI) / 180)} r="3.1" fill="var(--accent)" opacity="0.85" />
          ))}
          <circle cx="32" cy="8" r="2" fill="var(--gold)" />
        </svg>
      )}
    </span>
  )
}
