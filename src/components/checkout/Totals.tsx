import { CART_COPY } from '@/lib/content-data'
import { formatVnd } from '@/lib/format'

// Tạm tính / Phí giao hàng / Tổng cộng, shared by the cart summary and the checkout summary.
export function Totals({ total }: { total: number }) {
  const row = 'flex justify-between gap-3 text-[16px] leading-6'
  return (
    <div className="grid gap-3">
      <div className={row}>
        <span className="text-[var(--text-secondary)]">{CART_COPY.subtotal}</span>
        <span className="tabular-nums">{formatVnd(total)}</span>
      </div>
      <div className={row}>
        <span className="text-[var(--text-secondary)]">{CART_COPY.shipping}</span>
        <span>{CART_COPY.shippingValue}</span>
      </div>
      <div className={`${row} mt-1 flex-wrap items-baseline border-t border-[var(--border)] pt-4 font-semibold`}>
        <span className="text-[18px]">{CART_COPY.total}</span>
        <span className="price-num text-[26px] leading-8">{formatVnd(total)}</span>
      </div>
    </div>
  )
}
