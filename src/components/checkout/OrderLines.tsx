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

// List of the order: photo, name and line total, options and quantity. Used in the checkout summary and on the confirmation.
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
          price = <Amount value={item.unitPrice * item.quantity} className="price-num whitespace-nowrap text-body" />
        } else if (amounts.kind === 'live') {
          if (amounts.status === 'ready' && line?.available === false) {
            price = <span className="price-num whitespace-nowrap text-body">{CART_COPY.unavailableLine}</span>
          } else {
            price = (
              <Amount
                value={line ? line.price * item.quantity : null}
                status={amounts.status}
                className="price-num whitespace-nowrap text-body"
                skeleton="h-6 w-20"
              />
            )
          }
        }
        return (
          <li
            key={`${lineKey(item)}-${i}`}
            className={`grid grid-cols-[96px_minmax(0,1fr)] items-start gap-x-3.5 py-3 md:grid-cols-[120px_minmax(0,1fr)] ${ruled ? 'border-t border-[var(--border-soft)]' : ''}`}
          >
            <div className="aspect-[19/10]">
              <LineThumb item={item} src={line?.imageUrl ?? item.variantImageUrl} alt="" />
            </div>
            <div className="min-w-0">
              {/* The price shares the name's row and drops below it when both do not fit. */}
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-body font-semibold leading-[1.3]">{name}</span>
                {price}
              </div>
              <span className="block text-[14px] leading-5 text-[var(--text-muted-strong)]">
                {lineMeta(item.sizeLabel, item.selectedAttrs, item.quantity)}
              </span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
