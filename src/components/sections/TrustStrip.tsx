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

const DOT = <span aria-hidden="true" className="mx-2.5 h-1 w-1 shrink-0 rounded-full bg-[var(--gold)] md:mx-4" />

export function TrustStrip() {
  const art = useSeasonal()
  const line = art ? 'var(--border-gold)' : 'var(--border)'
  return (
    <>
      {/* Below lg: centred text, gold dots between items. One line on tablet; on phone two lines (2 + 2), and the
          dot is dropped at the line break, so none sits at a line start or end. */}
      <Container className="mt-4 md:mt-5 lg:hidden">
        <ul className="m-0 mx-auto flex max-w-[330px] list-none flex-wrap justify-center gap-y-1 p-0 text-[15px] leading-6 text-[var(--text-secondary)] md:max-w-none">
          {ITEMS_SM.map((t, i) => (
            <li
              key={t}
              className={`flex items-center whitespace-nowrap ${i >= 2 ? 'max-md:order-2' : ''}`}
            >
              {i > 0 && (i !== 2 ? DOT : <span className="hidden md:flex">{DOT}</span>)}
              {t}
            </li>
          ))}
          <li aria-hidden="true" className="order-1 h-0 basis-full md:hidden" />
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
