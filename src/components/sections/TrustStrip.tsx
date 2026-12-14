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
      <ul className="m-0 grid list-none grid-cols-2 gap-px overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--border)] p-0 lg:grid-cols-4">
        {ITEMS.map((t) => (
          <li key={t} className="flex min-h-[46px] items-center gap-2 bg-[var(--bg-card)] px-2 py-1 text-[12px] font-semibold leading-snug md:px-3.5 md:text-[13px]">
            <span aria-hidden="true" className="text-[var(--accent)]">✓</span>
            {t}
          </li>
        ))}
      </ul>
    </Container>
  )
}
