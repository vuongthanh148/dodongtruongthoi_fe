'use client'

import { Container } from '@/components/layout/Container'
import { SeasonGlyph } from '@/components/theme/seasonal/Glyphs'
import { useSeasonal } from '@/components/theme/seasonal/useSeasonal'
import { DELIVERY_FREE_SHORT } from '@/lib/delivery'

// [below lg, from lg]
const ITEMS = [
  ['Miễn phí giao hàng', DELIVERY_FREE_SHORT],
  ['Được kiểm tra hàng', 'Kiểm tra hàng trước khi thanh toán'],
  ['Bảo hành lâu dài', 'Bảo hành khung 10 năm, đồng trọn đời'],
  ['Làm tại Đại Bái', 'Chạm thủ công tại Đại Bái'],
]

// One strip at every width, right after the paintings: 2 x 2 cells on phones, four in a row from 768px.
export function TrustStrip() {
  const art = useSeasonal()
  const line = art ? 'var(--border-gold)' : 'var(--border)'
  return (
    <Container>
      <ul
        aria-label="Cam kết của shop"
        className="m-0 grid list-none grid-cols-2 gap-px overflow-hidden rounded-lg p-0 md:grid-cols-4"
        style={{ background: line, border: `1px solid ${line}` }}
      >
        {ITEMS.map(([short, full]) => (
          <li
            key={short}
            className="flex min-h-[42px] items-center gap-1.5 whitespace-nowrap bg-[var(--bg-card)] px-2 text-[13px] font-medium leading-[1.35] text-[var(--text-primary)] min-[375px]:text-[14px] md:min-h-[50px] md:gap-2 md:px-[14px] lg:whitespace-normal lg:font-semibold"
          >
            <span className="flex shrink-0 max-[359px]:hidden">
              {art ? <SeasonGlyph bloom={13} holly={8} /> : <span aria-hidden="true" className="text-[var(--accent)]">✓</span>}
            </span>
            <span className="lg:hidden">{short}</span>
            <span className="max-lg:hidden">{full}</span>
          </li>
        ))}
      </ul>
    </Container>
  )
}
