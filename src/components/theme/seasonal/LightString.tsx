'use client'

import { useId } from 'react'
import type { LightsSpec } from '@/lib/seasonal'

const COLS = ['#c8423b', '#d9b461', '#6fa47e', '#f2e0b4']

// Christmas light string: a sagging wire repeated per segment with four coloured bulbs and a soft glow.
// Scales to any width without distortion (SVG pattern), aria-hidden, hidden by the effects toggle.
export function LightString({ top = 0, left = 0, right = 0, height = 24, seg = 112, className = '' }: LightsSpec & { className?: string }) {
  const id = 'ls' + useId().replace(/[^a-z0-9]/gi, '')
  const sag = height * 0.5
  const q = (t: number) => 2 * (1 - t) * t * sag * 2 * 0.5 + 2
  return (
    <svg
      data-orn=""
      aria-hidden="true"
      className={`dd-orn absolute ${className}`}
      style={{ top, left, right, width: `calc(100% - ${left + right}px)`, height }}
    >
      <defs>
        <radialGradient id={id + 'g'}>
          <stop offset="0" stopColor="#ffe6a8" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffe6a8" stopOpacity="0" />
        </radialGradient>
        <pattern id={id} width={seg} height={height} patternUnits="userSpaceOnUse">
          <path d={`M0 2Q${seg / 2} ${2 + sag * 2} ${seg} 2`} fill="none" stroke="#3b2c1f" strokeWidth="1.2" />
          {[0.2, 0.4, 0.6, 0.8].map((t, i) => (
            <g key={i} transform={`translate(${seg * t} ${q(t)})`}>
              <circle cy={height * 0.3} r={height * 0.32} fill={`url(#${id}g)`} />
              <rect x="-2" y="0" width="4" height="3.2" rx="0.8" fill="#8a6f45" />
              <ellipse cy={3 + height * 0.16} rx={height * 0.1} ry={height * 0.16} fill={COLS[i]} />
              <ellipse cx={-height * 0.035} cy={2 + height * 0.12} rx={height * 0.03} ry={height * 0.06} fill="#fff" opacity="0.45" />
            </g>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
