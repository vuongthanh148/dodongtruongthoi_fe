import { SeasonGlyph } from '@/components/theme/seasonal/Glyphs'
import { Container } from '@/components/layout/Container'

const ITEMS = [
  'Giao miễn phí, 3–7 ngày',
  'Nhận hàng, kiểm kỹ rồi mới thanh toán',
  'Bảo hành khung 10 năm, đồng trọn đời',
  'Khắc tên, khắc logo theo yêu cầu',
]

export function TrustStrip() {
  return (
    <Container className="mt-2">
      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 lg:grid-cols-4 lg:gap-3">
        {ITEMS.map((t) => (
          <li key={t} className="dd-trust-li flex min-h-[52px] items-center gap-2 rounded-[var(--r-md)] bg-[var(--bg-card)] px-2.5 py-2 text-[12px] font-semibold leading-snug shadow-[var(--shadow-soft)] md:px-3.5 md:text-[13px]">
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
