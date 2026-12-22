import { SeasonGlyph } from '@/components/theme/seasonal/Glyphs'
import { Container } from '@/components/layout/Container'
import { DELIVERY_FREE_SHORT } from '@/lib/delivery'
import { SHOW_ENGRAVE } from '@/lib/features'

const ITEMS = [
  DELIVERY_FREE_SHORT,
  'Kiểm tra hàng trước khi thanh toán',
  'Bảo hành khung 10 năm, đồng trọn đời',
  SHOW_ENGRAVE ? 'Khắc tên, khắc logo theo yêu cầu' : 'Chạm thủ công tại Đại Bái',
]

export function TrustStrip() {
  return (
    <Container className="mt-2">
      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 lg:grid-cols-4 lg:gap-3">
        {ITEMS.map((t) => (
          <li key={t} className="dd-trust-li flex min-h-[52px] items-center gap-2 rounded-[var(--r-md)] bg-[var(--bg-card)] px-2.5 py-2 text-[12px] font-semibold leading-snug md:px-3.5 md:text-[13px]">
            <span aria-hidden="true" className="dd-check grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--tint-accent)] text-[11px] text-[var(--accent)]">
              <span className="dd-check-mark">✓</span>
              <SeasonGlyph />
            </span>
            {t}
          </li>
        ))}
      </ul>
    </Container>
  )
}
