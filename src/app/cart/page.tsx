'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Container } from '@/components/layout/Container'
import { Footer } from '@/components/layout/Footer'
import { DeskHeader } from '@/components/layout/Header'
import { PageHead } from '@/components/layout/PageHead'
import { PaintingSuggestions } from '@/components/listing/PaintingSuggestions'
import { TopBar } from '@/components/layout/TopBar'
import { BottomActionBar } from '@/components/ui/BottomActionBar'
import { StorageAlert } from '@/components/ui/StorageAlert'
import { Roll } from '@/components/ui/Roll'
import { UndoBar, type UndoState } from '@/components/ui/UndoBar'
import { LineThumb } from '@/components/checkout/LineThumb'
import { Amount, Totals } from '@/components/checkout/Totals'
import { ZaloLink } from '@/components/checkout/ZaloLink'
import { getCartItems, lineKey, removeCartLine, restoreCartLine, setCartQuantity, updateCartLines } from '@/lib/storage'
import { lineTitle, type CartLinePrice, type PriceStatus } from '@/lib/cart-prices'
import { useCartPrices } from '@/lib/use-cart-prices'
import { useCart, useMounted } from '@/lib/use-stored'
import { useListMotion } from '@/lib/use-list-motion'
import { changeOptionsHref, specRows } from '@/lib/cart-specs'
import { TRUST_TICKS } from '@/lib/delivery'
import { CART_COPY, FEEDBACK_COPY } from '@/lib/content-data'
import { formatVnd } from '@/lib/format'
import { shortTitle } from '@/lib/short-title'
import type { CartItem } from '@/lib/types'

function QtyStepper({ name, value, onChange }: { name: string; value: number; onChange: (next: number) => void }) {
  const btn = 'press h-11 w-11 text-[16px] md:text-[18px] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40'
  return (
    <div role="group" aria-label={CART_COPY.qtyGroup(name)} className="flex w-fit items-center overflow-hidden rounded-[8px] border border-[var(--border-control)] bg-[var(--bg-card)]">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={CART_COPY.decrease}>
        −
      </button>
      <span className="w-11 text-center text-[16px] md:text-[18px] font-semibold tabular-nums" aria-live="polite">
        <Roll value={value} />
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} aria-label={CART_COPY.increase}>
        +
      </button>
    </div>
  )
}

interface CartLineProps {
  item: CartItem
  line: CartLinePrice | undefined
  status: PriceStatus
  onRemove: () => void
  onQuantity: (next: number) => void
}

function CartLine({ item, line, status, onRemove, onQuantity }: CartLineProps) {
  const unavailable = status === 'ready' && line?.available === false
  const name = shortTitle(lineTitle(item, line))
  const specs = specRows(item.sizeLabel, item.selectedAttrs)
  const href = changeOptionsHref(item.productId, item.sizeId, line?.sizeCode, item.selectedAttrs)

  // Only the shop's confirmed price is printed. The stored unitPrice is never shown as a price.
  const price = (
    <div className="md:text-right" aria-busy={status === 'loading'}>
      {unavailable ? (
        <div className="text-[18px] md:text-[20px] font-semibold leading-[30px] text-[var(--accent)]">{CART_COPY.unavailableLine}</div>
      ) : (
        <>
          <div className="min-h-[30px]">
            <Amount
              value={line ? line.price * item.quantity : null}
              status={status}
              className="price-num whitespace-nowrap text-[18px] leading-[30px] md:text-[22px]"
              skeleton="h-[30px] w-32 md:ml-auto"
            />
          </div>
          {item.quantity > 1 && (
            <div className="min-h-5 whitespace-nowrap text-[14px] leading-5 text-[var(--text-muted-strong)]">
              {status === 'ready' && line ? (
                <>
                  {formatVnd(line.price)} × {item.quantity}
                </>
              ) : status === 'loading' ? (
                <span className="skel-s block h-5 w-20 rounded-[6px] md:ml-auto" />
              ) : null}
            </div>
          )}
        </>
      )}
    </div>
  )
  const links = (
    <div className="flex gap-6">
      <Link href={href} className="press press-wide inline-flex min-h-11 min-w-11 items-center text-body underline">
        {CART_COPY.changeOptions}
      </Link>
      <button type="button" data-remove="" onClick={onRemove} aria-label={CART_COPY.removeAria(name)} className="press press-wide inline-flex min-h-11 min-w-11 items-center text-body text-[var(--text-muted-strong)] underline">
        {CART_COPY.remove}
      </button>
    </div>
  )
  const stepper = <QtyStepper name={name} value={item.quantity} onChange={onQuantity} />

  return (
    <li data-flip={lineKey(item)} data-flip-item="" className="dd-card p-3 md:p-6">
      <div className="grid grid-cols-[88px_minmax(0,1fr)] min-[375px]:grid-cols-[120px_minmax(0,1fr)] gap-x-3 gap-y-2 md:grid-cols-[220px_minmax(0,1fr)_auto] md:gap-5 lg:grid-cols-[260px_minmax(0,1fr)_auto] lg:gap-7">
        <div className="aspect-[19/10] md:aspect-[3/2]">
          <LineThumb item={item} src={line?.imageUrl ?? item.variantImageUrl} alt={name} />
        </div>
        <div className="flex min-w-0 flex-col gap-1 md:gap-3">
          <h2 className="m-0 text-[18px] font-semibold leading-[1.3] md:text-[22px] md:leading-[1.35]">{name}</h2>
          <dl className="m-0 grid text-[14px] leading-5 md:gap-1.5 md:text-[16px] md:leading-6">
            {specs.map((row) => (
              <div key={row.label} className="grid grid-cols-[72px_minmax(0,1fr)] gap-2 md:grid-cols-[104px_minmax(0,1fr)] md:gap-3">
                <dt className="text-[var(--text-muted-strong)]">{row.label}</dt>
                <dd className="m-0">{row.value}</dd>
              </div>
            ))}
          </dl>
          {unavailable && (
            <p role="alert" className="m-0 text-body font-semibold text-[var(--accent)]">
              {CART_COPY.unavailableNotice}
            </p>
          )}
          <div className="hidden md:block">{links}</div>
        </div>
        <div className="hidden flex-col items-end justify-between gap-4 md:flex">
          {price}
          {stepper}
        </div>
        {/* phone: price and quantity, then the links, under the photo and the specs */}
        <div className="col-span-2 md:hidden">
          <div className="flex items-center justify-between gap-3">
            {price}
            {stepper}
          </div>
          <div className="-mb-2">{links}</div>
        </div>
      </div>
    </li>
  )
}

export default function CartPage() {
  const items = useCart()
  const loaded = useMounted()
  const { prices, status, retry } = useCartPrices(items)
  // Failed writes in a row (0 = none). A new failure scrolls the alert into view again.
  const [storageFails, setStorageFails] = useState(0)
  const reportWrite = (ok: boolean) => setStorageFails((n) => (ok ? 0 : n + 1))
  const [undo, setUndo] = useState<UndoState | null>(null)
  const undoId = useRef(0)
  // Price each line had when it was added (stored), kept for this visit so the "price changed" notice stays.
  const [addedAt, setAddedAt] = useState<Record<string, number>>({})
  const closeUndo = useCallback(() => setUndo(null), [])
  const { scope, capture } = useListMotion(items.length === 0 ? 'empty' : items.map(lineKey).join('|'))

  // Keep the stored copy in step with the shop (price, image and name). Writes only on change, never touches quantity.
  useEffect(() => {
    if (status !== 'ready' || items.length === 0) return
    const updates: Record<string, { unitPrice: number; variantImageUrl?: string; productTitle?: string }> = {}
    const first: Record<string, number> = {}
    for (const item of items) {
      const key = lineKey(item)
      const l = prices[key]
      if (!l || !l.available) continue
      first[key] = item.unitPrice
      updates[key] = { unitPrice: l.price, variantImageUrl: l.imageUrl ?? undefined, productTitle: l.title ?? undefined }
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAddedAt((prev) => {
      const missing = Object.keys(first).filter((k) => !(k in prev))
      return missing.length === 0 ? prev : { ...Object.fromEntries(missing.map((k) => [k, first[k]])), ...prev }
    })
    updateCartLines(updates)
  }, [items, prices, status])

  const handleRemove = (item: CartItem) => {
    const key = lineKey(item)
    const dropCapture = capture()
    const removed = removeCartLine(key)
    if (!removed) {
      dropCapture()
      // Only a line that is still stored means the write failed.
      if (getCartItems().some((entry) => lineKey(entry) === key)) reportWrite(false)
      return
    }
    reportWrite(true)
    undoId.current += 1
    setUndo({
      id: undoId.current,
      message: FEEDBACK_COPY.removedLine(shortTitle(lineTitle(item, prices[key]))),
      onUndo: () => {
        const dropRestore = capture()
        if (!restoreCartLine(removed.item, removed.index)) {
          dropRestore()
          reportWrite(false)
        }
      },
    })
  }

  const handleUpdateQuantity = (item: CartItem, newQty: number) => {
    if (newQty < 1) return
    reportWrite(setCartQuantity(lineKey(item), newQty))
  }

  const ready = status === 'ready'
  const hasUnavailable = ready && items.some((it) => prices[lineKey(it)]?.available === false)
  const subtotal = ready ? items.reduce((sum, item) => sum + (prices[lineKey(item)]?.price ?? 0) * item.quantity, 0) : null
  // A live campaign applies to some line.
  const promoOn = ready && items.some((it) => !!prices[lineKey(it)]?.campaign)
  // The price stored when the line was added is below today's list price. We cannot know whether there was an offer, so the notice only says the price changed.
  const priceChanged =
    ready &&
    items.some((it) => {
      const l = prices[lineKey(it)]
      return !!l && l.available && !l.campaign && (addedAt[lineKey(it)] ?? it.unitPrice) < l.listPrice
    })
  const notice = (text: { lead: string; rest: string }) => (
    <p role="status" className="dd-card m-0 mb-3 px-4 py-3 text-body">
      <b>{text.lead}</b> {text.rest}
    </p>
  )

  return (
    <div className="paper dd-page flex min-h-screen flex-col bg-[var(--bg-page)] pb-[calc(69px+env(safe-area-inset-bottom,0px))] lg:pb-0">
      <DeskHeader />
      <TopBar />
      <Breadcrumbs items={[{ label: 'Trang chủ', href: '/' }, { label: CART_COPY.title }]} />
      <PageHead title={CART_COPY.title} />
      {/* While the stored cart is read, and when it is empty, the footer stays below the first screen so it does not jump. */}
      <Container className={loaded && items.length > 0 ? '' : 'min-h-[calc(100vh-200px)]'}>
        {!loaded ? null : (
          <div ref={scope} className="contents">
            <StorageAlert failures={storageFails} className="mb-3" />
            {priceChanged && notice(CART_COPY.priceChanged)}
            {promoOn && notice(CART_COPY.promoOn)}
            {items.length === 0 ? (
              <div data-flip="empty" data-flip-item="" className="dd-card flex flex-col items-center gap-3 px-4 py-8">
                <h2 className="m-0 font-body text-[16px] md:text-[18px] font-semibold leading-[26px]">{CART_COPY.emptyTitle}</h2>
                <Link href="/products" className="dd-btn dd-btn-solid h-12 px-6">
                  {CART_COPY.emptyCta}
                </Link>
              </div>
            ) : (
              <div className="grid items-start gap-3 md:gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
                <div className="flex min-w-0 flex-col gap-3">
                  <ul aria-label={CART_COPY.listLabel} className="m-0 grid list-none gap-3 p-0 md:gap-4">
                    {items.map((item) => (
                      <CartLine
                        key={lineKey(item)}
                        item={item}
                        line={prices[lineKey(item)]}
                        status={status}
                        onRemove={() => handleRemove(item)}
                        onQuantity={(next) => handleUpdateQuantity(item, next)}
                      />
                    ))}
                  </ul>
                  <Link href="/products" data-flip="continue" className="inline-flex min-h-11 items-center self-start text-body font-semibold text-[var(--accent)] underline">
                    {CART_COPY.continueShopping}
                  </Link>
                </div>

                <aside data-flip="summary" className="dd-card grid items-start gap-3 p-3 md:grid-cols-2 md:gap-10 md:p-6 lg:sticky lg:top-[113px] lg:grid-cols-1 lg:gap-6">
                  <div className="grid gap-3 md:gap-4">
                    <h2 className="m-0 font-body text-[18px] md:text-[20px] font-semibold leading-[26px]">{CART_COPY.summaryTitle}</h2>
                    <Totals total={subtotal} status={status} />
                    {status === 'failed' && (
                      <div className="grid gap-3">
                        <p role="alert" className="m-0 text-body font-semibold text-[var(--accent)]">
                          {FEEDBACK_COPY.pricesFailedLong}
                        </p>
                        <button type="button" onClick={retry} className="dd-btn">
                          {FEEDBACK_COPY.retry}
                        </button>
                      </div>
                    )}
                    {hasUnavailable && (
                      <p role="alert" className="m-0 text-body font-semibold text-[var(--accent)]">
                        {CART_COPY.unavailableCart}
                      </p>
                    )}
                    {hasUnavailable ? (
                      <button type="button" disabled className="dd-btn dd-btn-solid hidden h-14 cursor-not-allowed text-[16px] md:text-[18px] opacity-50 lg:flex">
                        {CART_COPY.checkout}
                      </button>
                    ) : (
                      <Link href="/checkout" className="dd-btn dd-btn-solid hidden h-14 text-[16px] md:text-[18px] lg:flex">
                        {CART_COPY.checkout}
                      </Link>
                    )}
                  </div>
                  <ul className="m-0 grid list-none gap-1 border-t border-[var(--border-soft)] p-0 pt-3 text-body leading-6 md:gap-2.5 md:border-t-0 md:pt-[42px] lg:border-t lg:pt-5">
                    {TRUST_TICKS.map((t) => (
                      <li key={t} className="flex gap-2.5">
                        <span aria-hidden="true" className="font-bold text-[var(--accent)]">✓</span>
                        {t}
                      </li>
                    ))}
                  </ul>
                </aside>
              </div>
            )}
          </div>
        )}
        {loaded && items.length === 0 && <PaintingSuggestions />}
      </Container>

      <div className="flex-1" />
      <Footer contactBar={false} />

      {loaded && items.length > 0 && (
        <BottomActionBar
          large
          hideFrom="lg"
          totalLabel={CART_COPY.total}
          totalValue={<Amount value={subtotal} status={status} skeleton="h-[22px] w-28" />}
          ctaLabel={CART_COPY.checkout}
          extraActions={<ZaloLink />}
          {...(hasUnavailable ? { ctaDisabled: true } : { ctaHref: '/checkout' })}
        />
      )}
      <UndoBar undo={undo} onClose={closeUndo} />
    </div>
  )
}
