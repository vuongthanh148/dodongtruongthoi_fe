'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { CheckoutFooter, CheckoutHeader } from '@/components/checkout/CheckoutChrome'
import { Field } from '@/components/checkout/Field'
import { OrderConfirmation } from '@/components/checkout/OrderConfirmation'
import { TrustTicks } from '@/components/checkout/TrustTicks'
import { OrderLines } from '@/components/checkout/OrderLines'
import { Amount, Totals } from '@/components/checkout/Totals'
import { ZaloLink } from '@/components/checkout/ZaloLink'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Container } from '@/components/layout/Container'
import { PageHead } from '@/components/layout/PageHead'
import { BottomActionBar } from '@/components/ui/BottomActionBar'
import { scrollBehavior } from '@/lib/motion'
import { lineTitle } from '@/lib/cart-prices'
import { useCartPrices } from '@/lib/use-cart-prices'
import { confirmedAmounts, totalChanged } from '@/lib/order-amounts'
import { needsAddress, orderAddress, type PaymentMethod } from '@/lib/checkout-address'
import { getCartItems, clearCart, lineKey } from '@/lib/storage'
import { createOrder } from '@/lib/storefront-api'
import { CART_COPY, CHECKOUT_COPY, FEEDBACK_COPY } from '@/lib/content-data'
import { canonicalPhone, formatPhone, normalizeText, validateAddress, validateName, validatePhone } from '@/lib/checkout-validation'
import { PRIVACY_LINK, policyPath } from '@/lib/policies'
import type { CartItem } from '@/lib/types'

const PAYMENT_OPTIONS: PaymentMethod[] = ['cod', 'transfer', 'showroom']

export default function CheckoutPage() {
  const router = useRouter()
  // Read once on purpose (not useCart): clearing the cart after the order must not send this page to /cart before the confirmation shows.
  const [items, setItems] = useState<CartItem[]>([])
  const [cartLoaded, setCartLoaded] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [noteOpen, setNoteOpen] = useState(false)
  // Synchronous guard: two taps in the same frame both see loading=false, a ref does not.
  const submitLock = useRef(false)

  // Returned once by the create response; the backend never returns it again.
  const [lookupCode, setLookupCode] = useState<string | null>(null)
  // What the server answered about the amounts of the order just placed.
  const [confirmed, setConfirmed] = useState<(ReturnType<typeof confirmedAmounts> & { changed: boolean }) | null>(null)

  const [phone, setPhone] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [address, setAddress] = useState('')
  const [note, setNote] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod')
  const [errors, setErrors] = useState<{ name?: string; phone?: string; address?: string }>({})
  const pickup = !needsAddress(paymentMethod)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(getCartItems())
    setCartLoaded(true)
  }, [])

  useEffect(() => {
    if (cartLoaded && items.length === 0 && !submitted) {
      router.push('/cart')
    }
  }, [router, cartLoaded, items.length, submitted])

  useEffect(() => {
    if (submitted) window.scrollTo(0, 0)
  }, [submitted])

  // Prices come only from the shop's server. Until they are all loaded nothing is shown as a price and
  // the order cannot be sent; the price stored in the cart is never used as a fallback.
  const { prices, status, retry } = useCartPrices(items)
  const ready = cartLoaded && items.length > 0 && status === 'ready'
  const hasUnavailable = ready && items.some((it) => prices[lineKey(it)]?.available === false)
  const subtotal = ready ? items.reduce((sum, item) => sum + (prices[lineKey(item)]?.price ?? 0) * item.quantity, 0) : null
  const pieces = items.reduce((sum, item) => sum + item.quantity, 0)

  function focusField(id: string) {
    const el = document.getElementById(id)
    if (!el) return
    el.scrollIntoView({ block: 'center', behavior: scrollBehavior() })
    el.focus({ preventScroll: true })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading || submitLock.current || !ready) return
    setError('')

    // Required fields first, in page order. Focus goes to the first invalid one.
    const next = {
      name: validateName(customerName) ?? undefined,
      phone: validatePhone(phone) ?? undefined,
      address: pickup ? undefined : (validateAddress(address) ?? undefined),
    }
    setErrors(next)
    const firstInvalid = next.name ? 'checkout-name' : next.phone ? 'checkout-phone' : next.address ? 'checkout-address' : null
    if (firstInvalid) {
      focusField(firstInvalid)
      return
    }
    if (hasUnavailable) {
      setError(CHECKOUT_COPY.unavailable)
      return
    }

    const normalizedPhone = canonicalPhone(phone) as string
    submitLock.current = true
    setLoading(true)
    const shownTotal = subtotal
    const result = await createOrder({
      phone: normalizedPhone,
      customerName: normalizeText(customerName),
      address: normalizeText(orderAddress(paymentMethod, address)),
      note: note || undefined,
      paymentMethod,
      items: items.map((item) => {
        const line = prices[lineKey(item)]
        return {
          productId: item.productId,
          productTitle: lineTitle(item, line),
          sizeCode: line?.sizeCode ?? item.sizeId,
          sizeLabel: item.sizeLabel || item.sizeId,
          selectedAttrs: item.selectedAttrs,
          quantity: item.quantity,
          // The server prices the order itself; this value is only sent along.
          unitPrice: line?.price ?? 0,
          variantImageUrl: line?.imageUrl ?? item.variantImageUrl,
        }
      }),
    })

    if (result.kind === 'ok') {
      // After the server's OK only the server's amounts are shown.
      setConfirmed({
        ...confirmedAmounts(items, result.total_amount, result.items),
        changed: totalChanged(shownTotal, result.total_amount),
      })
      clearCart()
      setPhone(formatPhone(normalizedPhone))
      setLookupCode(result.lookup_code)
      setSubmitted(true)
      return
    }
    submitLock.current = false
    setLoading(false)
    if (result.kind === 'invalid') {
      // The server enforces the same rules; show its Vietnamese message at the field when it names one.
      const map: Record<string, 'name' | 'phone' | 'address'> = { customerName: 'name', phone: 'phone', address: 'address' }
      const key = result.field ? map[result.field] : undefined
      if (key && !(key === 'address' && pickup)) {
        setErrors({ [key]: result.message })
        focusField(`checkout-${key}`)
      } else {
        setError(result.message)
      }
      return
    }
    setError(CHECKOUT_COPY.connection)
  }

  if (submitted) {
    return (
      <OrderConfirmation
        items={items.map((item, i) => {
          const unit = confirmed?.unitPrices?.[i]
          return { ...item, productTitle: lineTitle(item, prices[lineKey(item)]), unitPrice: unit ?? 0, variantImageUrl: prices[lineKey(item)]?.imageUrl ?? item.variantImageUrl }
        })}
        showLineAmounts={confirmed?.unitPrices != null}
        phone={phone}
        lookupCode={lookupCode}
        paymentMethod={paymentMethod}
        total={confirmed?.total ?? null}
        totalChanged={confirmed?.changed ?? false}
      />
    )
  }

  const card = 'dd-card p-3 md:p-6'
  const h2 = 'm-0 mb-2 md:mb-4 font-body text-[16px] md:text-[18px] font-semibold leading-[26px]'
  const editCart = (
    <Link href="/cart" className="inline-flex min-h-11 items-center text-body text-[var(--accent)] underline">
      {CHECKOUT_COPY.editCart}
    </Link>
  )
  const terms = (
    <div className="flex flex-col">
      <p className="m-0 text-[14px] leading-5 text-[var(--text-secondary)]">{CHECKOUT_COPY.terms}</p>
      <div className="flex flex-wrap gap-x-4">
        <Link href={policyPath('warranty')} className="inline-flex min-h-11 items-center text-[14px] text-[var(--accent)] underline">
          {CHECKOUT_COPY.warrantyLink}
        </Link>
        <Link href={PRIVACY_LINK.href} className="inline-flex min-h-11 items-center text-[14px] text-[var(--accent)] underline">
          {PRIVACY_LINK.title}
        </Link>
      </div>
    </div>
  )
  const submitLabel = loading
    ? CHECKOUT_COPY.submitting
    : cartLoaded && items.length > 0 && status === 'loading'
      ? FEEDBACK_COPY.pricesLoadingSubmit
      : CHECKOUT_COPY.submit
  const submitDisabled = loading || !ready
  const lineAmounts = { kind: 'live', prices, status } as const

  return (
    <div className="paper dd-page flex min-h-screen flex-col bg-[var(--bg-page)] pb-[calc(69px+env(safe-area-inset-bottom,0px))] lg:pb-0">
      <CheckoutHeader />
      <Breadcrumbs
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: CART_COPY.title, href: '/cart' },
          { label: CHECKOUT_COPY.title },
        ]}
      />
      <PageHead title={CHECKOUT_COPY.title} />
      <Container>
        {items.length > 0 && (
          <div className="dd-card mb-3 px-3 py-0 md:mb-4 md:px-4 md:py-1 lg:hidden">
            <button
              type="button"
              aria-expanded={summaryOpen}
              aria-controls="checkout-summary"
              onClick={() => setSummaryOpen((v) => !v)}
              className="flex min-h-12 w-full items-center justify-between gap-2 text-body font-semibold"
            >
              <span>
                {CHECKOUT_COPY.orderToggle(pieces)} <span aria-hidden="true">{summaryOpen ? '▴' : '▾'}</span>
              </span>
              <Amount value={subtotal} status={status} className="price-num text-body" skeleton="h-6 w-24" />
            </button>
            {summaryOpen && (
              <div id="checkout-summary" className="border-t border-[var(--border-soft)] pb-3 pt-2">
                <OrderLines items={items} amounts={lineAmounts} />
                <Totals total={subtotal} status={status} />
              </div>
            )}
            {editCart}
          </div>
        )}

        <form
          id="checkout-form"
          noValidate
          onSubmit={handleSubmit}
          className="grid items-start gap-3 md:gap-6 lg:grid-cols-[minmax(0,1fr)_440px]"
        >
          <div className="flex min-w-0 flex-col gap-3 md:gap-4">
            <section className={card}>
              <h2 className={h2}>{pickup ? CHECKOUT_COPY.pickupTitle : CHECKOUT_COPY.recipientTitle}</h2>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
                <Field
                  id="checkout-name"
                  label={CHECKOUT_COPY.nameLabel}
                  type="text"
                  autoComplete="name"
                  required
                  aria-required="true"
                  value={customerName}
                  error={errors.name}
                  onChange={(e) => {
                    setCustomerName(e.target.value)
                    if (errors.name) setErrors((er) => ({ ...er, name: undefined }))
                  }}
                  onBlur={() => customerName !== '' && setErrors((er) => ({ ...er, name: validateName(customerName) ?? undefined }))}
                />
                <Field
                  id="checkout-phone"
                  label={CHECKOUT_COPY.phoneLabel}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  aria-required="true"
                  hint={CHECKOUT_COPY.phoneHint}
                  value={phone}
                  error={errors.phone}
                  onChange={(e) => {
                    setPhone(e.target.value)
                    if (errors.phone) setErrors((er) => ({ ...er, phone: undefined }))
                  }}
                  onBlur={() => {
                    if (phone.trim() === '') return
                    const canonical = canonicalPhone(phone)
                    // A valid number is shown in one format: 0912.015.596.
                    if (canonical) setPhone(formatPhone(canonical))
                    setErrors((er) => ({ ...er, phone: validatePhone(phone) ?? undefined }))
                  }}
                />
                {!pickup && (
                  <Field
                    id="checkout-address"
                    span
                    label={CHECKOUT_COPY.addressLabel}
                    type="text"
                    autoComplete="street-address"
                    required
                    aria-required="true"
                    hint={CHECKOUT_COPY.addressHint}
                    value={address}
                    error={errors.address}
                    onChange={(e) => {
                      setAddress(e.target.value)
                      if (errors.address) setErrors((er) => ({ ...er, address: undefined }))
                    }}
                    onBlur={() => address !== '' && setErrors((er) => ({ ...er, address: validateAddress(address) ?? undefined }))}
                  />
                )}
                {noteOpen || note !== '' ? (
                  <Field
                    id="checkout-note"
                    span
                    area
                    label={CHECKOUT_COPY.noteLabel}
                    hint={CHECKOUT_COPY.noteHint}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setNoteOpen(true)}
                    className="inline-flex min-h-11 items-center justify-self-start px-0 text-body font-semibold text-[var(--accent)] underline md:col-span-2"
                  >
                    {CHECKOUT_COPY.addNote}
                  </button>
                )}
              </div>
            </section>

            <section className={card}>
              <h2 className={h2}>{CHECKOUT_COPY.paymentTitle}</h2>
              <div role="radiogroup" aria-label={CHECKOUT_COPY.paymentAria} className="flex flex-col gap-2">
                {PAYMENT_OPTIONS.map((id) => {
                  const option = CHECKOUT_COPY.methods[id]
                  const selected = paymentMethod === id
                  return (
                    <label
                      key={id}
                      className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-[6px] px-3 py-2 md:min-h-16 md:px-4 md:py-2.5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--accent)] ${
                        selected ? 'border-2 border-[var(--accent)]' : 'border border-[var(--border-control)]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={id}
                        checked={selected}
                        onChange={() => setPaymentMethod(id)}
                        className="h-[18px] w-[18px] accent-[var(--accent)]"
                      />
                      <span className="text-body font-semibold leading-[19px]">
                        {option.label}
                        <span className="block text-[14px] font-normal text-[var(--text-muted-strong)]">{option.desc}</span>
                      </span>
                    </label>
                  )
                })}
              </div>
            </section>

            <section aria-label={CHECKOUT_COPY.processAria} className={card}>
              <h2 className="m-0 mb-2 font-body text-[16px] md:text-[18px] font-semibold leading-[26px]">{CHECKOUT_COPY.processTitle}</h2>
              <ol className="m-0 grid list-none gap-1 p-0 text-body md:gap-2 leading-5 md:grid-cols-3 md:gap-4">
                {CHECKOUT_COPY.steps[paymentMethod].map((t, i) => (
                  <li key={t} className="flex gap-2">
                    <b className="text-[var(--accent)]">{i + 1}</b>
                    {t}
                  </li>
                ))}
              </ol>
              <TrustTicks className="mt-3 border-t border-[var(--border-soft)] pt-3 md:grid-cols-2 lg:hidden" />
            </section>

            {cartLoaded && items.length > 0 && status === 'failed' && (
              <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[var(--accent)] bg-[var(--accent-subtle)] px-4 py-3 text-body text-[var(--accent)]">
                <span>{FEEDBACK_COPY.pricesFailedLong}</span>
                <button type="button" onClick={retry} className="dd-btn">
                  {FEEDBACK_COPY.retry}
                </button>
              </div>
            )}
            {error && (
              <div role="alert" className="rounded-[8px] border border-[var(--accent)] bg-[var(--accent-subtle)] px-4 py-3 text-body text-[var(--accent)]">
                {error}
              </div>
            )}
            <div className="lg:hidden">{terms}</div>
          </div>

          <aside className="dd-card hidden flex-col gap-3 p-6 lg:sticky lg:top-[113px] lg:flex">
            <div className="flex items-baseline justify-between">
              <h2 className="m-0 font-body text-[16px] md:text-[18px] font-semibold leading-[26px]">{CHECKOUT_COPY.orderTitle}</h2>
              {editCart}
            </div>
            <OrderLines items={items} amounts={lineAmounts} />
            <Totals total={subtotal} status={status} />
            <button
              type="submit"
              disabled={submitDisabled}
              aria-busy={loading}
              className="dd-btn dd-btn-solid h-12 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitLabel}
            </button>
            {terms}
            <TrustTicks className="border-t border-[var(--border-soft)] pt-3" />
          </aside>
        </form>
      </Container>

      <div className="flex-1" />
      <CheckoutFooter />

      {items.length > 0 && (
        <BottomActionBar
          large
          hideFrom="lg"
          totalLabel={CART_COPY.total}
          totalValue={<Amount value={subtotal} status={status} skeleton="h-[22px] w-28" />}
          ctaBusy={loading}
          ctaLabel={submitLabel}
          ctaType="submit"
          ctaForm="checkout-form"
          ctaDisabled={submitDisabled}
          extraActions={<ZaloLink />}
        />
      )}
    </div>
  )
}
