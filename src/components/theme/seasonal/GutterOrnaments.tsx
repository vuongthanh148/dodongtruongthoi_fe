'use client'

import { Orn } from './Orn'
import { useSeasonal } from './useSeasonal'

const MID = 'calc((100% - 1280px) / 4)'
const place = (side: 'left' | 'right') => ({ [side]: MID, transform: `translateX(${side === 'left' ? -50 : 50}%)` })

// Hanging ornaments in the side gutters, centred between the page edge and the content column. Rendered only at >= 1424px,
// where each gutter is >= 72px wide, so nothing can touch content. `anchored` items hang from their own section instead of a page y.
export function GutterOrnaments({ anchored = false }: { anchored?: boolean }) {
  const art = useSeasonal()
  if (!art) return null
  const items = anchored ? art.gutterAnchored : art.gutter
  if (items.length === 0) return null
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[45] hidden overflow-hidden min-[1424px]:block">
      {items.map((o, i) => (
        <Orn key={i} src={o.src} h={o.h} top={o.top} style={place(o.side)} />
      ))}
    </div>
  )
}
