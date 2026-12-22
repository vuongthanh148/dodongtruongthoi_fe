'use client'

import { useCallback, useEffect, useState } from 'react'
import { LookupLockedPanel } from '@/components/orders/LookupLockedPanel'
import { LookupOfflineNotice } from '@/components/orders/LookupOfflineNotice'
import { LookupVerifyPanel, type VerifyFeedback } from '@/components/orders/LookupVerifyPanel'
import { OrderDetailView } from '@/components/orders/OrderDetailView'
import { OrderPageShell } from '@/components/orders/OrderPageShell'
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge'
import { HOTLINE, HOTLINE_TEL } from '@/lib/constants'
import { ORDER_LOOKUP_COPY } from '@/lib/content-data'
import {
  clearStoredOrderToken,
  maskOrderCode,
  maskPhone,
  readStoredLock,
  writeStoredLock,
  writeStoredOrderToken,
} from '@/lib/order-lookup'
import { fetchOrderDetail, getOrdersByPhone, verifyOrderLookup } from '@/lib/storefront-api'
import type { Order, OrderSummary } from '@/lib/types'
import { formatPhone } from '@/lib/format'
import { shortTitle } from '@/lib/short-title'

type Step = 'phone' | 'list' | 'verify' | 'locked' | 'detail'

const HOTLINE_DISPLAY = formatPhone(HOTLINE)
const BODY = 'm-0 text-[16px] leading-[1.6] text-[var(--text-secondary)]'
const BACK = 'inline-flex min-h-11 items-center self-start text-[16px] font-semibold text-[var(--accent)] underline'

function HotlineLine({ lead }: { lead: string }) {
  return (
    <p className={BODY}>
      {lead}{' '}
      <a href={HOTLINE_TEL} className="price-num inline-flex min-h-11 items-center">
        {HOTLINE_DISPLAY}
      </a>
    </p>
  )
}

// Flow: phone -> list (masked) -> code -> locked | detail (partly masked). Every decision
// (wrong code, lock, token) comes from the server; the client only displays it.
export default function OrdersPage() {
  const [step, setStep] = useState<Step>('phone')
  const [phoneInput, setPhoneInput] = useState('')
  const [phone, setPhone] = useState('')
  const [orders, setOrders] = useState<OrderSummary[]>([])
  const [selected, setSelected] = useState<OrderSummary | null>(null)
  const [busy, setBusy] = useState(false)
  const [phoneError, setPhoneError] = useState('')
  const [offlineRetry, setOfflineRetry] = useState<(() => Promise<void>) | null>(null)
  const [lockedUntil, setLockedUntil] = useState<number | null>(null)
  const [verifyFeedback, setVerifyFeedback] = useState<VerifyFeedback>(null)
  const [verifyNotice, setVerifyNotice] = useState('')
  const [session, setSession] = useState<{ token: string; expiresAt: number } | null>(null)
  const [detail, setDetail] = useState<Order | null>(null)

  // Verified session ends at the server's expires_at: drop the detail and ask for the code again.
  useEffect(() => {
    if (!session) return
    const t = setTimeout(
      () => {
        setSession(null)
        setDetail(null)
        setVerifyFeedback(null)
        setVerifyNotice(ORDER_LOOKUP_COPY.sessionEnded)
        setStep((s) => (s === 'detail' ? 'verify' : s))
      },
      Math.max(0, session.expiresAt - Date.now())
    )
    return () => clearTimeout(t)
  }, [session])

  const handleLockExpired = useCallback(() => {
    setLockedUntil(null)
    setVerifyNotice(ORDER_LOOKUP_COPY.lockEnded)
    setVerifyFeedback(null)
    setStep((s) => (s === 'locked' ? 'verify' : s))
  }, [])

  async function lookupPhone(normalized: string) {
    setBusy(true)
    setPhoneError('')
    const result = await getOrdersByPhone(normalized)
    setBusy(false)
    if (result.kind === 'offline') {
      setOfflineRetry(() => () => lookupPhone(normalized))
      return
    }
    setOfflineRetry(null)
    if (result.kind === 'error') {
      setPhoneError(ORDER_LOOKUP_COPY.requestFailed)
      return
    }
    setPhone(normalized)
    setOrders(result.orders)
    setSession(null)
    setDetail(null)
    setVerifyFeedback(null)
    setVerifyNotice('')
    // A lock set earlier in this browser session still applies to this phone.
    setLockedUntil(readStoredLock(normalized))
    setStep('list')
  }

  function handlePhoneSubmit(e: React.FormEvent) {
    e.preventDefault()
    const normalized = phoneInput.replace(/\D/g, '')
    if (normalized.length < 9) {
      setPhoneError(ORDER_LOOKUP_COPY.phoneInvalid)
      return
    }
    void lookupPhone(normalized)
  }

  function openVerify(order: OrderSummary) {
    setSelected(order)
    setVerifyFeedback(null)
    setVerifyNotice('')
    setOfflineRetry(null)
    // Only a lock still in the future keeps the lock screen; an expired one returns to the code step.
    setStep(lockedUntil !== null && lockedUntil > Date.now() ? 'locked' : 'verify')
  }

  async function openDetail(orderId: string, token: string, expiresAt: number) {
    setBusy(true)
    const result = await fetchOrderDetail(orderId, token)
    setBusy(false)
    if (result.kind === 'offline') {
      setOfflineRetry(() => () => openDetail(orderId, token, expiresAt))
      return
    }
    setOfflineRetry(null)
    if (result.kind === 'ok') {
      setSession({ token, expiresAt })
      setDetail(result.order)
      setVerifyFeedback(null)
      setStep('detail')
      return
    }
    clearStoredOrderToken(orderId)
    setVerifyFeedback({
      message: result.kind === 'unauthorized' ? ORDER_LOOKUP_COPY.sessionInvalid : ORDER_LOOKUP_COPY.detailError,
      remaining: null,
      key: Date.now(),
    })
  }

  async function submitVerify(code: string) {
    if (!selected) return
    setBusy(true)
    setVerifyFeedback(null)
    setVerifyNotice('')
    const result = await verifyOrderLookup(phone, code)
    setBusy(false)
    if (result.kind === 'offline') {
      setOfflineRetry(() => () => submitVerify(code))
      return
    }
    setOfflineRetry(null)
    if (result.kind === 'invalid') {
      setVerifyFeedback({ message: ORDER_LOOKUP_COPY.wrongCode, remaining: result.remainingAttempts, key: Date.now() })
      return
    }
    if (result.kind === 'locked') {
      if (result.lockedUntil !== null) writeStoredLock(phone, result.lockedUntil)
      setLockedUntil(result.lockedUntil)
      setStep('locked')
      return
    }
    if (result.kind === 'error') {
      setVerifyFeedback({ message: ORDER_LOOKUP_COPY.verifyError, remaining: null, key: Date.now() })
      return
    }
    // The token is bound to the order the server verified. If it is not the row the user chose, do not show it.
    if (result.orderId !== selected.id) {
      setVerifyFeedback({ message: ORDER_LOOKUP_COPY.wrongCode, remaining: null, key: Date.now() })
      return
    }
    writeStoredOrderToken(result.orderId, { token: result.token, expiresAt: result.expiresAt })
    await openDetail(result.orderId, result.token, result.expiresAt)
  }

  function backToPhone() {
    setStep('phone')
    setPhoneInput('')
    setOrders([])
    setSession(null)
    setDetail(null)
    setLockedUntil(null)
    setOfflineRetry(null)
  }

  const offlineNotice = offlineRetry ? <LookupOfflineNotice onRetry={() => offlineRetry()} /> : null

  return (
    <OrderPageShell title={ORDER_LOOKUP_COPY.title} crumbs={[{ label: ORDER_LOOKUP_COPY.title }]}>
      <div key={step} className="lk-in">
        {step === 'phone' && (
          <div className="flex max-w-[560px] flex-col gap-3">
            <section className="dd-card p-4 md:p-6">
              <form onSubmit={handlePhoneSubmit} noValidate className="flex flex-col gap-4">
                <label className="flex flex-col gap-1 text-[16px] font-semibold">
                  {ORDER_LOOKUP_COPY.phoneLabel}
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phoneInput}
                    onChange={(e) => {
                      setPhoneInput(e.target.value)
                      setPhoneError('')
                    }}
                    placeholder={ORDER_LOOKUP_COPY.phonePlaceholder}
                    autoFocus
                    aria-invalid={!!phoneError}
                    aria-describedby={phoneError ? 'orders-phone-error' : undefined}
                    className="h-12 w-full rounded-[6px] border border-[var(--border-control)] bg-[var(--bg-card)] px-3 text-[16px] font-normal text-[var(--text-primary)] outline-none focus-visible:border-[var(--accent)] focus-visible:shadow-[0_0_0_3px_var(--accent-subtle)]"
                  />
                </label>
                {phoneError ? (
                  <div id="orders-phone-error" role="alert" className="rounded-[6px] bg-[var(--accent-subtle)] px-3.5 py-2.5 text-[16px] text-[var(--accent)]">
                    {phoneError}
                  </div>
                ) : null}
                <button type="submit" disabled={busy} aria-busy={busy} className="dd-btn dd-btn-solid h-14 disabled:cursor-not-allowed disabled:opacity-60">
                  {busy ? ORDER_LOOKUP_COPY.phoneBusy : ORDER_LOOKUP_COPY.phoneSubmit}
                </button>
              </form>
            </section>
            {offlineNotice}
            <HotlineLine lead={ORDER_LOOKUP_COPY.help} />
          </div>
        )}

        {step === 'list' && (
          <div className="flex max-w-[560px] flex-col gap-3">
            <p className={BODY}>
              {ORDER_LOOKUP_COPY.listCount(orders.length)} <b className="tabular-nums text-[var(--text-primary)]">{maskPhone(phone)}</b>
            </p>

            {orders.length === 0 ? (
              <section className="dd-card flex flex-col items-center gap-3 px-4 py-8 text-center">
                <h2 className="m-0 text-[22px] font-semibold leading-[1.35]">{ORDER_LOOKUP_COPY.emptyTitle}</h2>
                <p className={BODY}>{ORDER_LOOKUP_COPY.emptyBody}</p>
                <a href={HOTLINE_TEL} className="price-num inline-flex min-h-11 items-center">
                  {HOTLINE_DISPLAY}
                </a>
              </section>
            ) : (
              orders.map((order) => {
                const names = order.items.map((i) => shortTitle(i.productTitle)).join(', ')
                const dateLabel = new Date(order.createdAt).toLocaleDateString('vi-VN', { year: 'numeric', month: '2-digit', day: '2-digit' })
                return (
                  <section key={order.id} className="dd-card flex flex-col gap-4 p-4 md:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-[16px]">{ORDER_LOOKUP_COPY.placedOn(dateLabel)}</span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <b className="text-[16px] leading-6">{names}</b>
                    <button type="button" onClick={() => openVerify(order)} className="dd-btn dd-btn-solid h-12">
                      {ORDER_LOOKUP_COPY.viewDetail}
                    </button>
                  </section>
                )
              })
            )}
            <button type="button" onClick={backToPhone} className={BACK}>
              {ORDER_LOOKUP_COPY.changePhone}
            </button>
          </div>
        )}

        {step === 'verify' && selected && (
          <div className="flex max-w-[560px] flex-col gap-3">
            {verifyNotice ? (
              <div role="status" className="dd-card px-4 py-3 text-[16px]">
                {verifyNotice}
              </div>
            ) : null}
            {offlineNotice}
            <LookupVerifyPanel
              title={ORDER_LOOKUP_COPY.verifyTitle(maskOrderCode(selected.id))}
              askPhone={false}
              knownPhone={phone}
              busy={busy}
              feedback={verifyFeedback}
              onSubmit={(_phone, code) => void submitVerify(code)}
              footer={
                <>
                  <HotlineLine lead={ORDER_LOOKUP_COPY.forgotCode} />
                  <button type="button" onClick={() => setStep('list')} className={BACK}>
                    {ORDER_LOOKUP_COPY.backToList}
                  </button>
                </>
              }
            />
          </div>
        )}

        {step === 'locked' && (
          <div className="flex max-w-[560px] flex-col gap-3">
            <LookupLockedPanel lockedUntil={lockedUntil} onExpired={handleLockExpired} />
            <button type="button" onClick={() => setStep('list')} className={BACK}>
              {ORDER_LOOKUP_COPY.backToList}
            </button>
          </div>
        )}

        {step === 'detail' && detail && session && (
          <div className="flex flex-col gap-3">
            <OrderDetailView
              order={detail}
              token={session.token}
              onOrderChange={setDetail}
              onUnauthorized={() => {
                clearStoredOrderToken(detail.id)
                setSession(null)
                setDetail(null)
                setVerifyFeedback({ message: ORDER_LOOKUP_COPY.sessionInvalid, remaining: null, key: Date.now() })
                setStep('verify')
              }}
            />
            <button
              type="button"
              onClick={() => {
                setSession(null)
                setDetail(null)
                setStep('list')
              }}
              className={BACK}
            >
              {ORDER_LOOKUP_COPY.back}
            </button>
          </div>
        )}
      </div>
    </OrderPageShell>
  )
}
