'use client'

import { Container } from '@/components/layout/Container'
import { SeasonGlyph } from '@/components/theme/seasonal/Glyphs'
import { useSeasonal } from '@/components/theme/seasonal/useSeasonal'
import { DELIVERY_FREE_SHORT } from '@/lib/delivery'
import { SHOW_ENGRAVE } from '@/lib/features'

// lg and up: one box of four cells.
const ITEMS = [
  DELIVERY_FREE_SHORT,
  'Kiểm tra hàng trước khi thanh toán',
  'Bảo hành khung 10 năm, đồng trọn đời',
  SHOW_ENGRAVE ? 'Khắc tên, khắc logo theo yêu cầu' : 'Chạm thủ công tại Đại Bái',
]

// Below lg: plain short text. The first item differs from the prototype on purpose ("Miễn phí giao hàng").
const ITEMS_SM = ['Miễn phí giao hàng', 'Được kiểm tra hàng', 'Bảo hành lâu dài', 'Làm tại Đại Bái']

export function TrustStrip() {
  const art = useSeasonal()
  const line = art ? 'var(--border-gold)' : 'var(--border)'
  return (
    <>
      {/* Phone: two by two, left-aligned on the same columns as the painting grid below. Tablet: one centred line. */}
      <Container className="mt-3 md:mt-5 lg:hidden">
        <ul className="m-0 grid list-none grid-cols-2 gap-x-3 gap-y-1 p-0 text-[14px] leading-6 text-[var(--text-primary)] min-[390px]:text-[15px] md:flex md:justify-center md:gap-x-8">
          {ITEMS_SM.map((t) => (
            <li key={t} className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="flex max-[359px]:hidden">
                {art ? <SeasonGlyph bloom={13} holly={8} /> : <span aria-hidden="true" className="text-[var(--accent)]">✓</span>}
              </span>
              {t}
            </li>
          ))}
        </ul>
      </Container>
      <Container className="mt-2 max-lg:hidden">
        <ul
          className="m-0 grid list-none grid-cols-4 gap-px overflow-hidden rounded-lg p-0"
          style={{ background: line, border: `1px solid ${line}` }}
        >
          {ITEMS.map((t) => (
            <li key={t} className="flex min-h-[50px] items-center gap-2 bg-[var(--bg-card)] px-[14px] text-[14px] font-semibold leading-[1.35]">
              {art ? <SeasonGlyph bloom={13} holly={8} /> : <span aria-hidden="true" className="text-[var(--accent)]">✓</span>}
              {t}
            </li>
          ))}
        </ul>
      </Container>
    </>
  )
}
