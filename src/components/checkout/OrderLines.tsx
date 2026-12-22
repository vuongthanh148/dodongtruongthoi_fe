import { LineThumb } from '@/components/checkout/LineThumb'
import { specRows } from '@/lib/cart-specs'
import type { CartLinePrice } from '@/lib/cart-prices'
import { CART_COPY, CHECKOUT_COPY } from '@/lib/content-data'
import { formatVnd } from '@/lib/format'
import { shortTitle } from '@/lib/short-title'
import type { CartItem } from '@/lib/types'

/** One-line summary of a line: "127×237 cm · gỗ sồi · đồng vàng · hàng thường · SL 1". */
export function lineMeta(sizeLabel: string | undefined, attrs: Record<string, string> | undefined, qty: number): string {
  const parts = specRows(sizeLabel, attrs).map((r) => r.value.toLocaleLowerCase('vi'))
  return [...parts, `${CHECKOUT_COPY.quantityShort} ${qty}`].join(' · ')
}

// Compact list of the order: photo, name, options and quantity, line total. Used in the checkout summary and on the confirmation.
export function OrderLines({
  items,
  linePrices,
  ruled = false,
}: {
  items: CartItem[]
  linePrices: Record<number, CartLinePrice>
  ruled?: boolean
}) {
  return (
    <ul className="m-0 list-none p-0">
      {items.map((item, i) => {
        const line = linePrices[i]
        const name = shortTitle(item.productTitle || item.productId)
        const total = (line?.price ?? item.unitPrice) * item.quantity
        return (
          <li
            key={`${item.productId}-${item.sizeId ?? ''}-${i}`}
            className={`grid grid-cols-[72px_minmax(0,1fr)] items-center gap-x-3.5 py-3 md:grid-cols-[56px_minmax(0,1fr)_auto] ${ruled ? 'border-t border-[var(--border-soft)]' : ''}`}
          >
            <div className="h-[54px] md:h-[42px]">
              <LineThumb item={item} src={line?.imageUrl ?? item.variantImageUrl} alt="" />
            </div>
            <span className="min-w-0 text-[16px] font-semibold leading-[1.3]">
              {name}
              <span className="block text-[14px] font-normal leading-5 text-[var(--text-muted-strong)]">
                {lineMeta(item.sizeLabel, item.selectedAttrs, item.quantity)}
              </span>
            </span>
            <span className="price-num col-start-2 mt-1 text-[16px] md:col-start-auto md:mt-0">
              {line?.available === false ? CART_COPY.unavailableLine : formatVnd(total)}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
