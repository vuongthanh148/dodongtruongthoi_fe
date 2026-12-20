'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Container } from '@/components/layout/Container'
import { Footer } from '@/components/layout/Footer'
import { DeskHeader } from '@/components/layout/Header'
import { MenuDrawer } from '@/components/layout/MenuDrawer'
import { TopBar } from '@/components/layout/TopBar'
import { ArtPiece } from '@/components/ui/ArtPiece'
import { BottomActionBar } from '@/components/ui/BottomActionBar'
import { BankTransferPanel, CopyButton } from '@/components/checkout/BankTransferPanel'
import { fetchLivePrices, type CartLinePrice } from '@/lib/cart-prices'
import { getCartItems, clearCart } from '@/lib/storage'
import { createOrder } from '@/lib/storefront-api'
import { formatVnd } from '@/lib/format'
import { CART_COPY, CHECKOUT_COPY, CONFIRM_COPY } from '@/lib/content-data'
import { maskPhone } from '@/lib/order-lookup'
import { canonicalPhone, formatPhone, normalizeText, validateAddress, validateName, validatePhone } from '@/lib/checkout-validation'
import { PRIVACY_LINK, policyPath } from '@/lib/policies'
import type { CartItem } from '@/lib/types'
import { attrLabels } from '@/lib/variant-labels'

type PaymentMethod = 'cod' | 'transfer' | 'showroom'

const PAYMENT_OPTIONS: PaymentMethod[] = ['cod', 'transfer', 'showroom']
const FIELD_CLASS =
  'w-full rounded-[6px] border border-[var(--border-control)] bg-[var(--bg-card)] px-3 py-3 font-body text-[16px] text-[var(--text-primary)] outline-none transition-[border-color,box-shadow] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-subtle)]'
const LABEL_CLASS = 'mb-1.5 block font-body text-[13px] font-medium text-[var(--text-secondary)]'
const ERROR_FIELD = 'border-[var(--accent)] shadow-[0_0_0_3px_var(--accent-subtle)]'
const CARD_CLASS = 'rounded-[10px] border border-[var(--border)] bg-[var(--bg-card)] p-3 md:p-4'

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} role="alert" className="mt-1.5 text-[13px] font-medium leading-[1.4] text-[var(--accent)]">
      {children}
    </p>
  )
}

function OrderItemsCard({
  items,
  linePrices,
  title,
}: {
  items: CartItem[]
  linePrices: Record<number, CartLinePrice>
  title: string
}) {
  return (
    <section className="flex flex-col gap-4 rounded-[10px] border border-[var(--border)] bg-[var(--bg-card)] p-4">
      <h2 className="font-body text-[16px] font-semibold text-[var(--text-primary)]">{title}</h2>
      {items.map((item, index) => {
        const unitPrice = linePrices[index]?.price ?? item.unitPrice
        const meta = [item.sizeLabel, ...attrLabels(item.selectedAttrs)]
          .filter(Boolean)
          .join(' · ')
        return (
          <div
            key={`${item.productId}-${item.sizeId ?? ''}-${index}`}
            className="grid grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-3 border-b border-[var(--border-soft)] pb-4 last:border-b-0 last:pb-0"
          >
            <div className="overflow-hidden rounded-[8px] bg-[var(--bg-surface)] p-1.5">
              <ArtPiece
                bg={(item.selectedAttrs?.['bg_tone'] as 'gold' | 'red' | 'bronze' | 'dark' | undefined) ?? 'gold'}
                frame={(item.selectedAttrs?.['frame'] as 'bronze' | 'gold' | 'dark' | 'carved' | undefined) ?? 'bronze'}
                label=""
                pad={3}
                aspect="4/3"
                imgSrc={linePrices[index]?.imageUrl ?? item.variantImageUrl}
              />
            </div>
            <div className="min-w-0">
              <div className="font-body text-[15px] font-semibold leading-[1.3] text-[var(--text-primary)]">
                {item.productTitle || item.productId}
              </div>
              <div className="mt-0.5 text-[13px] text-[var(--text-muted-strong)]">
                {meta ? `${meta} · ` : ''}x{item.quantity}
              </div>
            </div>
            {linePrices[index]?.available === false ? (
              <span className="text-[13px] font-semibold text-[var(--accent)]">Không có</span>
            ) : (
              <span className="price-num text-[15px] tabular-nums">{formatVnd(unitPrice * item.quantity)}</span>
            )}
          </div>
        )
      })}
    </section>
  )
}

function TotalsCard({ subtotal, children }: { subtotal: number; children?: React.ReactNode }) {
  return (
    <section className={`${CARD_CLASS} flex flex-col gap-4`}>
      <h2 className="font-body text-[18px] font-semibold text-[var(--text-primary)] xl:text-[20px]">{CART_COPY.summaryTitle}</h2>
      <dl className="flex flex-col gap-2.5 text-[14px]">
        <div className="flex justify-between gap-4">
          <dt className="text-[var(--text-muted-strong)]">{CART_COPY.subtotal}</dt>
          <dd className="tabular-nums">{formatVnd(subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[var(--text-muted-strong)]">{CART_COPY.shipping}</dt>
          <dd>{CART_COPY.shippingValue}</dd>
        </div>
      </dl>
      <div className="h-px bg-[var(--border-soft)]" />
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-body text-[16px] font-semibold text-[var(--text-primary)]">{CART_COPY.total}</span>
        <span className="price-num text-[24px] md:text-[26px]">{formatVnd(subtotal)}</span>
      </div>
      {children}
    </section>
  )
}

export default function CheckoutPage() {
  const router = useRouter()
  const [items, setItems] = useState<CartItem[]>([])
  const [linePrices, setLinePrices] = useState<Record<number, CartLinePrice>>({})
  const [cartLoaded, setCartLoaded] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  // Returned once by the create response; the backend never returns it again.
  const [lookupCode, setLookupCode] = useState<string | null>(null)

  const [phone, setPhone] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [address, setAddress] = useState('')
  const [note, setNote] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod')
  const [errors, setErrors] = useState<{ name?: string; phone?: string; address?: string }>({})
  const hasUnavailable = items.some((_, i) => linePrices[i]?.available === false)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(getCartItems())
    setCartLoaded(true)
  }, [])

  useEffect(() => {
    if (items.length === 0) return
    fetchLivePrices(items).then(setLinePrices)
  }, [items])

  useEffect(() => {
    if (cartLoaded && items.length === 0 && !submitted) {
      router.push('/cart')
    }
  }, [router, cartLoaded, items.length, submitted])

  // Live price when available, otherwise the price stored at add-to-cart time.
  // The server prices the order itself; this value is only sent as unitPrice and ignored there.
  const effectivePrice = (item: CartItem, index: number) => linePrices[index]?.price ?? item.unitPrice
  const subtotal = items.reduce((sum, item, i) => sum + effectivePrice(item, i) * item.quantity, 0)

  function focusField(id: string) {
    const el = document.getElementById(id)
    if (!el) return
    el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    el.focus({ preventScroll: true })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return
    setError('')

    // Required fields first, in page order. Focus goes to the first invalid one.
    const next = {
      name: validateName(customerName) ?? undefined,
      phone: validatePhone(phone) ?? undefined,
      address: validateAddress(address) ?? undefined,
    }
    setErrors(next)
    const firstInvalid = next.name ? 'checkout-name' : next.phone ? 'checkout-phone' : next.address ? 'checkout-address' : null
    if (firstInvalid) {
      focusField(firstInvalid)
      return
    }
    if (hasUnavailable) {
      setError('Giỏ có sản phẩm không còn bán ở phiên bản đã chọn. Vui lòng quay lại giỏ hàng để đổi tùy chọn.')
      return
    }

    const normalizedPhone = canonicalPhone(phone) as string
    setLoading(true)
    const result = await createOrder({
      phone: normalizedPhone,
      customerName: normalizeText(customerName),
      address: normalizeText(address),
      note: note || undefined,
      paymentMethod,
      items: items.map((item, index) => ({
        productId: item.productId,
        productTitle: item.productTitle || item.productId,
        sizeCode: linePrices[index]?.sizeCode ?? item.sizeId,
        sizeLabel: item.sizeLabel || item.sizeId,
        selectedAttrs: item.selectedAttrs,
        quantity: item.quantity,
        unitPrice: effectivePrice(item, index),
        variantImageUrl: linePrices[index]?.imageUrl ?? item.variantImageUrl,
      })),
    })

    if (result.kind === 'ok') {
      clearCart()
      setPhone(formatPhone(normalizedPhone))
      setLookupCode(result.lookup_code)
      setSubmitted(true)
      return
    }
    setLoading(false)
    if (result.kind === 'invalid') {
      // The server enforces the same rules; show its Vietnamese message at the field when it names one.
      const map: Record<string, 'name' | 'phone' | 'address'> = { customerName: 'name', phone: 'phone', address: 'address' }
      const key = result.field ? map[result.field] : undefined
      if (key) {
        setErrors({ [key]: result.message })
        focusField(`checkout-${key}`)
      } else {
        setError(result.message)
      }
      return
    }
    setError('Có lỗi khi kết nối. Vui lòng thử lại.')
  }

  const confirmation = (
    <div className="grid gap-6 pt-4 md:pt-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-10">
      <section className="flex min-w-0 flex-col gap-5">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] md:h-14 md:w-14" aria-hidden="true">
            <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
          <div className="min-w-0">
            <h1 className="font-heading text-[26px] font-semibold leading-[1.15] text-[var(--text-primary)] md:text-[30px] lg:text-[34px] xl:text-[36px]">
              {CONFIRM_COPY.title}
            </h1>
            <p className="mt-1.5 text-[15px] leading-[1.55] text-[var(--text-secondary)]">{CONFIRM_COPY.body(phone)}</p>
          </div>
        </div>

        <div className={`${CARD_CLASS} flex flex-col gap-3.5`}>
          <div className="eyebrow m-0">{CONFIRM_COPY.trackEyebrow}</div>
          <p className="m-0 text-[14px] leading-[1.5] text-[var(--text-secondary)]">{CONFIRM_COPY.trackBody}</p>
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-3 border-t border-[var(--border-soft)] py-2.5">
              <span className="text-[13px] text-[var(--text-muted)]">{CONFIRM_COPY.phoneRowLabel}</span>
              <b className="tabular-nums">{maskPhone(phone)}</b>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-[var(--border-soft)] py-2.5">
              <span className="text-[13px] text-[var(--text-muted)]">{CONFIRM_COPY.codeRowLabel}</span>
              <span className="flex items-center gap-2.5">
                <b className="tabular-nums text-[var(--accent)]">{lookupCode}</b>
                {lookupCode && <CopyButton text={lookupCode} label={CONFIRM_COPY.codeRowLabel} />}
              </span>
            </div>
          </div>
          <Link
            href="/orders"
            className="inline-flex h-[48px] items-center justify-center gap-2 rounded-[6px] bg-[var(--accent)] px-[22px] font-body text-[15px] font-semibold text-white no-underline"
          >
            {CONFIRM_COPY.track} →
          </Link>
          <p className="m-0 text-[12.5px] leading-[1.5] text-[var(--text-muted)]">{CONFIRM_COPY.trackHint}</p>
        </div>

        {paymentMethod === 'transfer' && <BankTransferPanel mode="confirm" amount={subtotal} memo={lookupCode} />}

        <div className="flex flex-col gap-1.5 rounded-[10px] bg-[var(--bg-surface-alt)] p-5">
          <h2 className="font-body text-[16px] font-semibold text-[var(--text-primary)]">{CONFIRM_COPY.nextTitle}</h2>
          <p className="text-[14px] leading-[1.55] text-[var(--text-secondary)]">{CONFIRM_COPY.nextBody}</p>
        </div>

        <Link
          href="/"
          className="inline-flex h-[50px] items-center justify-center rounded-[6px] border-[1.5px] border-[var(--accent)] px-[22px] font-body text-[15px] font-semibold text-[var(--accent)] no-underline"
        >
          {CONFIRM_COPY.continueShopping}
        </Link>
      </section>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-[92px]">
        <OrderItemsCard items={items} linePrices={linePrices} title={CONFIRM_COPY.itemsTitle} />
        <TotalsCard subtotal={subtotal}>
          <div className="border-t border-[var(--border-soft)] pt-3 text-[13px] text-[var(--text-muted-strong)]">
            {CONFIRM_COPY.paymentLabel}: {CHECKOUT_COPY.methods[paymentMethod].label}
          </div>
        </TotalsCard>
      </aside>
    </div>
  )

  // lg: two columns, form left and items + summary sticky right.
  // md/sm: one column, items card first, form, then summary (the right column dissolves
  // with `contents` so its cards take part in the form's flex order).
  const form = (
    <form
      id="checkout-form"
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 pt-3 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-6 xl:grid-cols-[minmax(0,1fr)_440px]"
    >
      <div className="order-2 flex min-w-0 flex-col gap-3 lg:order-none">
        <section className={CARD_CLASS}>
          <h2 className="mb-3 font-body text-[18px] font-semibold text-[var(--text-primary)]">
            {CHECKOUT_COPY.recipientTitle}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="checkout-name" className={LABEL_CLASS}>
                {CHECKOUT_COPY.nameLabel} <span className="text-[var(--accent)]" aria-hidden="true">*</span>
              </label>
              <input
                id="checkout-name"
                type="text"
                autoComplete="name"
                required
                aria-required="true"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'checkout-name-error' : undefined}
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value)
                  if (errors.name) setErrors((er) => ({ ...er, name: undefined }))
                }}
                onBlur={() => customerName !== '' && setErrors((er) => ({ ...er, name: validateName(customerName) ?? undefined }))}
                placeholder={CHECKOUT_COPY.namePlaceholder}
                className={`${FIELD_CLASS} ${errors.name ? ERROR_FIELD : ''}`}
              />
              {errors.name && <FieldError id="checkout-name-error">{errors.name}</FieldError>}
            </div>
            <div>
              <label htmlFor="checkout-phone" className={LABEL_CLASS}>
                {CHECKOUT_COPY.phoneLabel} <span className="text-[var(--accent)]" aria-hidden="true">*</span>
              </label>
              <input
                id="checkout-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                aria-required="true"
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? 'checkout-phone-error' : undefined}
                value={phone}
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
                placeholder={CHECKOUT_COPY.phonePlaceholder}
                className={`${FIELD_CLASS} ${errors.phone ? ERROR_FIELD : ''}`}
              />
              {errors.phone && <FieldError id="checkout-phone-error">{errors.phone}</FieldError>}
            </div>
            <div className="md:col-span-2">
              <label htmlFor="checkout-address" className={LABEL_CLASS}>
                {CHECKOUT_COPY.addressLabel} <span className="text-[var(--accent)]" aria-hidden="true">*</span>
              </label>
              <input
                id="checkout-address"
                type="text"
                autoComplete="street-address"
                required
                aria-required="true"
                aria-invalid={!!errors.address}
                aria-describedby={errors.address ? 'checkout-address-error' : undefined}
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value)
                  if (errors.address) setErrors((er) => ({ ...er, address: undefined }))
                }}
                onBlur={() => address !== '' && setErrors((er) => ({ ...er, address: validateAddress(address) ?? undefined }))}
                placeholder={CHECKOUT_COPY.addressPlaceholder}
                className={`${FIELD_CLASS} ${errors.address ? ERROR_FIELD : ''}`}
              />
              {errors.address && <FieldError id="checkout-address-error">{errors.address}</FieldError>}
            </div>
            <div className="md:col-span-2">
              <label htmlFor="checkout-note" className={LABEL_CLASS}>
                {CHECKOUT_COPY.noteLabel}
              </label>
              <textarea
                id="checkout-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={CHECKOUT_COPY.notePlaceholder}
                rows={3}
                className={`${FIELD_CLASS} resize-none rounded-[8px]`}
              />
            </div>
          </div>
        </section>

        <section className={CARD_CLASS}>
          <h2 className="mb-3 font-body text-[18px] font-semibold text-[var(--text-primary)]">
            {CHECKOUT_COPY.paymentTitle}
          </h2>
          <div role="radiogroup" aria-label={CHECKOUT_COPY.paymentTitle} className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {PAYMENT_OPTIONS.map((id) => {
              const selected = paymentMethod === id
              const option = CHECKOUT_COPY.methods[id]
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setPaymentMethod(id)}
                  className={`flex flex-col gap-1 rounded-[8px] p-4 text-left transition-colors ${
                    selected
                      ? 'border-[1.5px] border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--accent)]'
                      : 'border border-[var(--border-control)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                  }`}
                >
                  <span className="font-body text-[15px] font-semibold">{option.label}</span>
                  <span className="text-[13px] text-[var(--text-muted-strong)]">{option.desc}</span>
                </button>
              )
            })}
          </div>
          {paymentMethod === 'transfer' && (
            <div className="mt-5">
              <BankTransferPanel mode="checkout" amount={subtotal} memo={null} />
            </div>
          )}
        </section>

        {error && (
          <div role="alert" className="rounded-[8px] border border-[var(--accent-subtle)] bg-[var(--accent-subtle)] px-3.5 py-3 text-[14px] text-[var(--accent)]">
            {error}
          </div>
        )}

        <Link href="/cart" className="inline-flex min-h-11 w-fit items-center font-body text-[14px] font-semibold text-[var(--accent)]">
          {CHECKOUT_COPY.back}
        </Link>
      </div>

      <div className="contents lg:sticky lg:top-[92px] lg:flex lg:flex-col lg:gap-4">
        <div className="order-1 lg:order-none">
          <OrderItemsCard items={items} linePrices={linePrices} title={CHECKOUT_COPY.itemsTitle} />
        </div>
        <div className="order-3 flex flex-col gap-4 lg:order-none">
          <TotalsCard subtotal={subtotal}>
            {/* Below md the BottomActionBar submits the form */}
            <button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className="hidden h-[50px] w-full items-center justify-center rounded-[6px] bg-[var(--accent)] font-body text-[15px] font-semibold text-white md:flex disabled:cursor-not-allowed"
            >
              {loading ? CHECKOUT_COPY.submitting : CHECKOUT_COPY.submit}
            </button>
            <p className="text-[13px] leading-[1.5] text-[var(--text-muted-strong)]">{CHECKOUT_COPY.terms}</p>
            <div className="flex flex-wrap gap-x-4">
              <Link href={policyPath('bao-hanh')} className="inline-flex min-h-11 items-center text-[13px] text-[var(--accent)] underline">
                {CHECKOUT_COPY.warrantyLink}
              </Link>
              <Link href={PRIVACY_LINK.href} className="inline-flex min-h-11 items-center text-[13px] text-[var(--accent)] underline">
                {PRIVACY_LINK.title}
              </Link>
            </div>
          </TotalsCard>
          <p className="rounded-[10px] border border-[var(--border-soft)] bg-[var(--bg-surface-alt)] px-4 py-3 text-[13px] leading-[1.55] text-[var(--text-secondary)]">
            {CHECKOUT_COPY.staffNote}
          </p>
        </div>
      </div>
    </form>
  )

  return (
    <div className="paper dd-page flex min-h-screen flex-col bg-[var(--bg-page)] pb-24 md:pb-0">
      <DeskHeader />
      <TopBar
        title={CHECKOUT_COPY.title}
        onMenu={() => setIsMenuOpen(true)}
        onOpenSaved={() => router.push('/saved')}
      />
      <MenuDrawer open={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      <Breadcrumbs
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: CART_COPY.title, href: '/cart' },
          { label: CHECKOUT_COPY.title },
        ]}
      />
      <Container>
        {submitted ? (
          confirmation
        ) : (
          <>
            <h1 className="m-0 font-heading text-[22px] font-semibold leading-[1.4] text-[var(--text-primary)] md:text-[28px]">
              {CHECKOUT_COPY.title}
            </h1>
            {form}
          </>
        )}
      </Container>

      <div className="flex-1" />
      <Footer contactBar={false} strip={false} />

      {!submitted && items.length > 0 && (
        <BottomActionBar
          totalLabel={CART_COPY.total}
          totalValue={formatVnd(subtotal)}
          ctaBusy={loading}
          ctaLabel={loading ? CHECKOUT_COPY.submitting : CHECKOUT_COPY.submit}
          ctaType="submit"
          ctaForm="checkout-form"
          ctaDisabled={loading}
        />
      )}
    </div>
  )
}
