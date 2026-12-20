'use client'

import { Orn } from './Orn'
import { useSeasonal } from './useSeasonal'
import type { FootItem } from '@/lib/seasonal'

function Band({ h, items, className }: { h: number; items: FootItem[]; className: string }) {
  return (
    <div aria-hidden="true" className={`relative overflow-hidden ${className}`} style={{ height: h }}>
      {items.map((o, i) => (
        <Orn
          key={i}
          src={o.src}
          w={o.w}
          h={o.h}
          left={o.left}
          right={o.right}
          bottom={o.bottom ?? 0}
          style={{ objectPosition: `${o.right !== undefined ? 'right' : 'left'} bottom` }}
        />
      ))}
    </div>
  )
}

// Strip just above the footer, flush with its top edge. Items sit at the page margins; the middle stays empty.
// Height 128 from tablet up, 72 on phones. Overflow is clipped.
export function FooterStrip() {
  const art = useSeasonal()
  if (!art) return null
  return (
    <>
      <Band h={art.foot.lg.h} items={art.foot.lg.items} className="-mb-8 mt-2 max-md:hidden" />
      <Band h={art.foot.sm.h} items={art.foot.sm.items} className="-mb-6 mt-1 md:hidden" />
    </>
  )
}
