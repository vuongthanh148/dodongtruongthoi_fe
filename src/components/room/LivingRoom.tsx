'use client'

import { useId } from 'react'
import { useSeasonal } from '@/components/theme/seasonal/useSeasonal'
import { metres } from '@/lib/room-fit'
import { benchW, centerY, cx, defs, floor, furniture, light, shell, top } from './room-svg'

export interface LivingRoomProps {
  /** Wall width the furniture is laid out for (m). */
  wall: number
  /** Wall width as drawn (cm). Equals wall * 100 at rest; the picker animates it. */
  wallCm: number
  /** Painting box as drawn (cm), centred on the wall. */
  paintW: number
  paintH: number
  /** Height (cm) of the chosen size, used to place the painting's centre. */
  sizeH: number
  /** Chosen size label for the aria-label, e.g. '127×237'. */
  sizeLabel: string
  /** Painting photo, whole frame included. */
  src: string
  /** true when the photo is stretched to the exact size box; false when the box already has the photo's ratio. */
  stretch: boolean
  /** Fill the height of the parent (lg two-column layout) instead of the viewBox ratio. */
  fill?: boolean
}

const Raw = ({ html }: { html: string }) => <g dangerouslySetInnerHTML={{ __html: html }} />

// The room is 1 unit = 1 cm. Text in the picture is larger on phones (x1.65): both label sets are rendered and CSS
// shows one, so server HTML and hydration agree at every width.
export function LivingRoom({ wall, wallCm, paintW, paintH, sizeH, sizeLabel, src, stretch, fill = false }: LivingRoomProps) {
  const art = useSeasonal()
  const tet = art !== null && art.glyph !== 'holly'
  const id = 'rm' + useId().replace(/[^a-z0-9]/gi, '')
  const x0 = cx - wallCm / 2
  const x1 = cx + wallCm / 2
  const x = cx - paintW / 2
  const y = centerY(sizeH) - paintH / 2
  const dim = top + 18
  const gap = Math.round((wallCm - paintW) / 2)
  const fits = gap >= 0
  const edge = cx + benchW(wall) / 2
  // Stand next to the chair, never in front of the TV.
  const px = wall >= 3.6 ? (edge + 45 + x1) / 2 + 2 : edge + 64
  const line = { stroke: '#8a1a14', strokeWidth: 1 }
  const wallLabel = `Tường ${metres(wall)}`

  const labels = (z: number) => {
    const tw = 88 * z
    const txt = { fontSize: 12 * z, fontWeight: 700, fill: '#3a2417', textAnchor: 'middle' as const }
    return (
      <>
        <rect x={cx - tw / 2} y={dim - 9 * z} width={tw} height={18 * z} rx={9 * z} fill="#fffaf0" stroke="#d6ae63" strokeWidth="0.8" />
        <text x={cx} y={dim + 4 * z} {...txt}>{wallLabel}</text>
        <text x={Math.min(px, 500 - 38 * z)} y={326} {...txt} stroke="#f6ecd9" strokeWidth="3" paintOrder="stroke">Cao 1,65 m</text>
      </>
    )
  }

  return (
    <svg
      viewBox="0 -46 500 376"
      role="img"
      aria-label={`Phòng khách, tường rộng ${metres(wall)}, tranh ${sizeLabel} cm${fits ? `, mỗi bên còn ${gap} cm` : ', tranh rộng hơn tường'}. Người trong hình cao 1,65 m`}
      preserveAspectRatio="xMidYMax slice"
      className={`block w-full ${fill ? 'h-auto lg:h-full' : 'h-auto'}`}
      style={{ fontFamily: 'var(--font-body)' }}
    >
      <defs dangerouslySetInnerHTML={{ __html: defs(id) }} />
      <Raw html={shell(id, wallCm)} />
      <Raw html={light(id, paintW, paintH)} />
      {/* The painting: a real photo of the whole piece, frame included, never cropped. */}
      <g opacity={fits ? 1 : 0.5}>
        <rect x={x + 2} y={y + 5} width={paintW} height={paintH} rx="1" fill="rgba(50,22,8,0.35)" />
        <image href={src} x={x} y={y} width={paintW} height={paintH} preserveAspectRatio={stretch ? 'none' : 'xMidYMid meet'} />
      </g>
      {/* A 1,65 m person: plain silhouette, only to compare sizes. */}
      <g transform={`translate(${px} ${floor + 14})`}>
        <ellipse rx="16" ry="3" fill="rgba(30,12,4,0.25)" />
        <g fill="#b9a68c">
          <circle cy="-152" r="13" />
          <path d="M-19 -116q0-17 17-17h4q17 0 17 17v46a5.500 5.500 0 0 1-9 0v-38h-1V-5a5 5 0 0 1-8 0V-66h-2V-5a5 5 0 0 1-8 0V-108h-1v38a5.500 5.500 0 0 1-9 0z" />
        </g>
      </g>
      <Raw html={furniture(id, wall, tet, paintW)} />
      {/* Dimension line */}
      <line x1={x0 + 1} x2={x1 - 1} y1={dim} y2={dim} {...line} />
      <path d={`M${x0 + 1} ${dim - 5}v10M${x1 - 1} ${dim - 5}v10`} {...line} />
      <g className="md:hidden">{labels(1.65)}</g>
      <g className="hidden md:block">{labels(1)}</g>
    </svg>
  )
}
