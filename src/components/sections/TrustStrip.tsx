'use client'

import { Container } from '@/components/layout/Container'
import { SeasonGlyph } from '@/components/theme/seasonal/Glyphs'
import { useSeasonal } from '@/components/theme/seasonal/useSeasonal'
import { DELIVERY_FREE_SHORT } from '@/lib/delivery'

// lg and up: one box of four cells.
const ITEMS = [
  DELIVERY_FREE_SHORT,
  'Kiểm tra hàng trước khi thanh toán',
  'Bảo hành khung 10 năm, đồng trọn đời',
  'Chạm thủ công tại Đại Bái',
]

// Below lg: plain short text. The first item differs from the prototype on purpose ("Miễn phí giao hàng").
const ITEMS_SM = ['Miễn phí giao hàng', 'Được kiểm tra hàng', 'Bảo hành lâu dài', 'Làm tại Đại Bái']

function TrustItems({ className }: { className: string }) {
  const art = useSeasonal()
  return (
    <ul className={`m-0 list-none p-0 text-[var(--text-primary)] ${className}`}>
      {ITEMS_SM.map((t) => (
        <li key={t} className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="flex max-[359px]:hidden">
            {art ? <SeasonGlyph bloom={13} holly={8} /> : <span aria-hidden="true" className="text-[var(--accent)]">✓</span>}
          </span>
          {t}
        </li>
      ))}
    </ul>
  )
}

/** Phones only: a full row of the painting grid, right under the first two paintings, on the same two columns. */
export function PhoneTrust() {
  return <TrustItems className="col-span-2 grid grid-cols-2 gap-x-3 text-[14px] leading-[22px] min-[390px]:text-[15px] md:hidden" />
}

export function TrustStrip() {
  const art = useSeasonal()
  const line = art ? 'var(--border-gold)' : 'var(--border)'
  return (
    <>
      {/* Tablet: one centred line. Phones show the same four points under the first two paintings (PhoneTrust). */}
      <Container className="mt-5 hidden md:block lg:hidden">
        <TrustItems className="flex justify-center gap-x-8 gap-y-1 text-[15px] leading-6" />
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
