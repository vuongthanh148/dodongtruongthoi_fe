import { Amount } from '@/components/checkout/Totals'
import { LineThumb } from '@/components/checkout/LineThumb'
import { specRows } from '@/lib/cart-specs'
import { lineTitle, type CartLinePrice, type PriceStatus } from '@/lib/cart-prices'
import { CART_COPY, CHECKOUT_COPY } from '@/lib/content-data'
import { lineKey } from '@/lib/storage'
import { shortTitle } from '@/lib/short-title'
import type { CartItem } from '@/lib/types'

/** One-line summary of a line: "127×237 cm · gỗ sồi · đồng vàng · hàng thường · SL 1". */
export function lineMeta(sizeLabel: string | undefined, attrs: Record<string, string> | undefined, qty: number): string {
  const parts = specRows(sizeLabel, attrs).map((r) => r.value.toLocaleLowerCase('vi'))
  return [...parts, `${CHECKOUT_COPY.quantityShort} ${qty}`].join(' · ')
}

/**
 * Where the line amounts come from:
 * - live: the shop's current prices (checkout summary), shown only once loaded;
 * - server: the items already carry unit prices the server returned (order lookup, confirmation);
 * - hidden: no amounts are shown.
 */
export type LineAmounts =
  | { kind: 'live'; prices: Record<string, CartLinePrice>; status: PriceStatus }
  | { kind: 'server' }
  | { kind: 'hidden' }

// Compact list of the order: photo, name, options and quantity, line total. Used in the checkout summary and on the confirmation.
export function OrderLines({
  items,
  amounts,
  ruled = false,
}: {
  items: CartItem[]
  amounts: LineAmounts
  ruled?: boolean
}) {
  return (
    <ul className="m-0 list-none p-0">
      {items.map((item, i) => {
        const line = amounts.kind === 'live' ? amounts.prices[lineKey(item)] : undefined
        const name = shortTitle(lineTitle(item, line))
        let price: React.ReactNode = null
        if (amounts.kind === 'server') {
          price = <Amount value={item.unitPrice * item.quantity} className="price-num text-[16px]" />
        } else if (amounts.kind === 'live') {
          if (amounts.status === 'ready' && line?.available === false) {
            price = <span className="price-num text-[16px]">{CART_COPY.unavailableLine}</span>
          } else {
            price = (
              <Amount
                value={line ? line.price * item.quantity : null}
                status={amounts.status}
                className="price-num text-[16px]"
                skeleton="h-6 w-20"
              />
            )
          }
        }
        return (
          <li
            key={`${lineKey(item)}-${i}`}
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
            {price && <span className="col-start-2 mt-1 md:col-start-auto md:mt-0">{price}</span>}
          </li>
        )
      })}
    </ul>
  )
}
