import type { PriceStatus } from '@/lib/cart-prices'
import { CART_COPY, FEEDBACK_COPY } from '@/lib/content-data'
import { formatVnd } from '@/lib/format'

/**
 * An amount that is shown only when the server confirmed it. While the price loads there is a bar of the same
 * height, and when it could not be loaded the text says so. The browser's own guess is never printed.
 */
export function Amount({
  value,
  status = 'ready',
  className,
  skeleton = 'h-6 w-28',
}: {
  value: number | null
  status?: PriceStatus
  className?: string
  /** Size of the loading bar: same height as the amount it stands in for. */
  skeleton?: string
}) {
  if (status === 'ready' && value !== null) return <span className={className}>{formatVnd(value)}</span>
  if (status === 'failed') {
    return <span className="text-body font-semibold leading-6 text-[var(--accent)]">{FEEDBACK_COPY.pricesFailed}</span>
  }
  return <span aria-busy="true" className={`skel-s block rounded-[6px] ${skeleton}`} />
}

// Tạm tính / Phí giao hàng / Tổng cộng, shared by the cart summary and the checkout summary.
// total is null until the shop's prices are known.
export function Totals({ total, status = 'ready' }: { total: number | null; status?: PriceStatus }) {
  const row = 'flex justify-between gap-3 text-body leading-6'
  return (
    <div className="grid gap-3">
      <div className={row}>
        <span className="text-[var(--text-secondary)]">{CART_COPY.subtotal}</span>
        <Amount value={total} status={status} className="tabular-nums" skeleton="h-6 w-24" />
      </div>
      <div className={row}>
        <span className="text-[var(--text-secondary)]">{CART_COPY.shipping}</span>
        <span>{CART_COPY.shippingValue}</span>
      </div>
      <div className={`${row} mt-1 flex-wrap items-baseline border-t border-[var(--border)] pt-4 font-semibold`}>
        <span className="text-[16px] md:text-[18px]">{CART_COPY.total}</span>
        <Amount value={total} status={status} className="price-num text-[22px] md:text-[26px] leading-8" skeleton="h-8 w-32 self-center" />
      </div>
    </div>
  )
}
