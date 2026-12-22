'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Container } from '@/components/layout/Container'
import { Footer } from '@/components/layout/Footer'
import { DeskHeader } from '@/components/layout/Header'
import { PageHead } from '@/components/layout/PageHead'
import { TopBar } from '@/components/layout/TopBar'
import { BottomActionBar } from '@/components/ui/BottomActionBar'
import { LineThumb } from '@/components/checkout/LineThumb'
import { Totals } from '@/components/checkout/Totals'
import { ZaloLink } from '@/components/checkout/ZaloLink'
import { getCartItems, removeCartItem, setCartItems } from '@/lib/storage'
import { dropLinePrice, fetchLivePrices, type CartLinePrice } from '@/lib/cart-prices'
import { changeOptionsHref, specRows } from '@/lib/cart-specs'
import { TRUST_TICKS } from '@/lib/delivery'
import { formatVnd } from '@/lib/format'
import { CART_COPY } from '@/lib/content-data'
import { shortTitle } from '@/lib/short-title'
import type { CartItem } from '@/lib/types'

function QtyStepper({ name, value, onChange }: { name: string; value: number; onChange: (next: number) => void }) {
  const btn = 'h-11 w-11 text-[18px] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40'
  return (
    <div role="group" aria-label={CART_COPY.qtyGroup(name)} className="flex w-fit items-center overflow-hidden rounded-[8px] border border-[var(--border-control)] bg-[var(--bg-card)]">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={CART_COPY.decrease}>
        −
      </button>
      <span className="w-11 text-center text-[18px] font-semibold tabular-nums" aria-live="polite">
        {value}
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
  onRemove: () => void
  onQuantity: (next: number) => void
}

function CartLine({ item, line, onRemove, onQuantity }: CartLineProps) {
  const unavailable = line?.available === false
  const unit = line?.price ?? item.unitPrice
  const name = shortTitle(item.productTitle || item.productId)
  const specs = specRows(item.sizeLabel, item.selectedAttrs)
  const href = changeOptionsHref(item.productId, item.sizeId, line?.sizeCode, item.selectedAttrs)

  const price = (
    <div className="md:text-right">
      {unavailable ? (
        <div className="text-[20px] font-semibold leading-[30px] text-[var(--accent)]">{CART_COPY.unavailableLine}</div>
      ) : (
        <div className="price-num whitespace-nowrap text-[20px] leading-[30px] md:text-[22px]">{formatVnd(unit * item.quantity)}</div>
      )}
      {!unavailable && item.quantity > 1 && (
        <div className="whitespace-nowrap text-[14px] leading-5 text-[var(--text-muted-strong)]">
          {formatVnd(unit)} × {item.quantity}
        </div>
      )}
    </div>
  )
  const links = (
    <div className="flex gap-6">
      <Link href={href} className="inline-flex min-h-11 min-w-11 items-center text-[16px] underline">
        {CART_COPY.changeOptions}
      </Link>
      <button type="button" onClick={onRemove} aria-label={CART_COPY.removeAria(name)} className="inline-flex min-h-11 min-w-11 items-center text-[16px] text-[var(--text-muted-strong)] underline">
        {CART_COPY.remove}
      </button>
    </div>
  )
  const stepper = <QtyStepper name={name} value={item.quantity} onChange={onQuantity} />

  return (
    <li className="dd-card p-4 md:p-6">
      <div className="grid gap-4 md:grid-cols-[220px_minmax(0,1fr)_auto] md:gap-5 lg:grid-cols-[260px_minmax(0,1fr)_auto] lg:gap-7">
        <div className="aspect-[2/1] md:aspect-[3/2]">
          <LineThumb item={item} src={line?.imageUrl ?? item.variantImageUrl} alt={name} />
        </div>
        <div className="flex min-w-0 flex-col gap-4 md:gap-3">
          <h2 className="m-0 text-[20px] font-semibold leading-[1.35] md:text-[22px]">{name}</h2>
          <dl className="m-0 grid gap-1.5 text-[16px] leading-6">
            {specs.map((row) => (
              <div key={row.label} className="grid grid-cols-[104px_minmax(0,1fr)] gap-3">
                <dt className="text-[var(--text-muted-strong)]">{row.label}</dt>
                <dd className="m-0">{row.value}</dd>
              </div>
            ))}
          </dl>
          {unavailable && (
            <p role="alert" className="m-0 text-[16px] font-semibold text-[var(--accent)]">
              {CART_COPY.unavailableNotice}
            </p>
          )}
          <div className="flex items-center justify-between gap-3 md:hidden">
            {price}
            {stepper}
          </div>
          <div className="md:hidden">{links}</div>
          <div className="hidden md:block">{links}</div>
        </div>
        <div className="hidden flex-col items-end justify-between gap-4 md:flex">
          {price}
          {stepper}
        </div>
      </div>
    </li>
  )
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([])
  const [loaded, setLoaded] = useState(false)
  const [linePrices, setLinePrices] = useState<Record<number, CartLinePrice>>({})

  useEffect(() => {
    const stored = getCartItems()
    fetchLivePrices(stored).then((live) => {
      setLinePrices(live)
      // Keep the stored copy in step with the backend (price and image), unless the cart changed meanwhile.
      const current = getCartItems()
      if (current.length !== stored.length) return
      const synced = current.map((it, i) => {
        const l = live[i]
        if (!l || !l.available) return it
        return { ...it, unitPrice: l.price, variantImageUrl: l.imageUrl ?? it.variantImageUrl }
      })
      setCartItems(synced)
    })
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(stored)
    setLoaded(true)
  }, [])

  const handleRemove = (index: number) => {
    removeCartItem(index)
    setItems(getCartItems())
    setLinePrices((prev) => dropLinePrice(prev, index))
  }

  const handleUpdateQuantity = (index: number, newQty: number) => {
    if (newQty < 1) return
    const updated = [...items]
    updated[index] = { ...updated[index], quantity: newQty }
    setCartItems(updated)
    setItems(updated)
  }

  const linePrice = (item: CartItem, index: number) => linePrices[index]?.price ?? item.unitPrice
  const hasUnavailable = items.some((_, i) => linePrices[i]?.available === false)
  const subtotal = items.reduce((sum, item, i) => sum + linePrice(item, i) * item.quantity, 0)
  // A live campaign applies to some line, or one that was on sale when added has ended since.
  const promoOn = items.some((_, i) => !!linePrices[i]?.campaign)
  const promoEnded = items.some((it, i) => {
    const l = linePrices[i]
    return !!l && !l.campaign && it.unitPrice < l.listPrice
  })
  const notice = (text: { lead: string; rest: string }) => (
    <p role="status" className="dd-card m-0 mb-3 px-4 py-3 text-[16px]">
      <b>{text.lead}</b> {text.rest}
    </p>
  )

  return (
    <div className="paper dd-page flex min-h-screen flex-col bg-[var(--bg-page)] pb-[calc(69px+env(safe-area-inset-bottom,0px))] lg:pb-0">
      <DeskHeader />
      <TopBar />
      <Breadcrumbs items={[{ label: 'Trang chủ', href: '/' }, { label: CART_COPY.title }]} />
      <PageHead title={CART_COPY.title} />
      <Container>
        {!loaded ? null : (
          <>
            {promoEnded && notice(CART_COPY.promoEnded)}
            {promoOn && notice(CART_COPY.promoOn)}
            {items.length === 0 ? (
              <div className="dd-card flex flex-col items-center gap-3 px-4 py-8">
                <h2 className="m-0 font-body text-[18px] font-semibold leading-[26px]">{CART_COPY.emptyTitle}</h2>
                <Link href="/products" className="dd-btn dd-btn-solid h-12 px-6">
                  {CART_COPY.emptyCta}
                </Link>
              </div>
            ) : (
              <div className="grid items-start gap-3 md:gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
                <div className="flex min-w-0 flex-col gap-3">
                  <ul aria-label={CART_COPY.listLabel} className="m-0 grid list-none gap-3 p-0 md:gap-4">
                    {items.map((item, index) => (
                      <CartLine
                        key={`${item.productId}-${item.sizeId ?? ''}-${index}`}
                        item={item}
                        line={linePrices[index]}
                        onRemove={() => handleRemove(index)}
                        onQuantity={(next) => handleUpdateQuantity(index, next)}
                      />
                    ))}
                  </ul>
                  <Link href="/products" className="inline-flex min-h-11 items-center self-start text-[16px] font-semibold text-[var(--accent)] underline">
                    {CART_COPY.continueShopping}
                  </Link>
                </div>

                <aside className="dd-card grid items-start gap-6 p-4 md:grid-cols-2 md:gap-10 md:p-6 lg:sticky lg:top-[113px] lg:grid-cols-1 lg:gap-6">
                  <div className="grid gap-4">
                    <h2 className="m-0 font-body text-[20px] font-semibold leading-[26px]">{CART_COPY.summaryTitle}</h2>
                    <Totals total={subtotal} />
                    {hasUnavailable && (
                      <p role="alert" className="m-0 text-[16px] font-semibold text-[var(--accent)]">
                        {CART_COPY.unavailableCart}
                      </p>
                    )}
                    {hasUnavailable ? (
                      <button type="button" disabled className="dd-btn dd-btn-solid hidden h-14 cursor-not-allowed text-[18px] opacity-50 lg:flex">
                        {CART_COPY.checkout}
                      </button>
                    ) : (
                      <Link href="/checkout" className="dd-btn dd-btn-solid hidden h-14 text-[18px] lg:flex">
                        {CART_COPY.checkout}
                      </Link>
                    )}
                  </div>
                  <ul className="m-0 grid list-none gap-2.5 border-t border-[var(--border-soft)] p-0 pt-5 text-[16px] leading-6 md:border-t-0 md:pt-[42px] lg:border-t lg:pt-5">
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
          </>
        )}
      </Container>

      <div className="flex-1" />
      <Footer contactBar={false} />

      {loaded && items.length > 0 && (
        <BottomActionBar
          large
          hideFrom="lg"
          totalLabel={CART_COPY.total}
          totalValue={formatVnd(subtotal)}
          ctaLabel={CART_COPY.checkout}
          extraActions={<ZaloLink />}
          {...(hasUnavailable ? { ctaDisabled: true } : { ctaHref: '/checkout' })}
        />
      )}
    </div>
  )
}
