'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { LookupLockedPanel } from '@/components/orders/LookupLockedPanel'
import { LookupOfflineNotice } from '@/components/orders/LookupOfflineNotice'
import { LookupVerifyPanel, type VerifyFeedback } from '@/components/orders/LookupVerifyPanel'
import { OrderDetailView } from '@/components/orders/OrderDetailView'
import { OrderPageShell } from '@/components/orders/OrderPageShell'
import { HOTLINE, HOTLINE_TEL } from '@/lib/constants'
import { ORDER_DETAIL_COPY, ORDER_LOOKUP_COPY } from '@/lib/content-data'
import {
  clearStoredOrderToken,
  maskOrderCode,
  readStoredLock,
  readStoredOrderToken,
  writeStoredLock,
  writeStoredOrderToken,
} from '@/lib/order-lookup'
import { fetchOrderDetail, verifyOrderLookup } from '@/lib/storefront-api'
import type { Order } from '@/lib/types'
import { formatPhone } from '@/lib/format'

type Phase = 'loading' | 'verify' | 'locked' | 'ready' | 'offline' | 'error'
type Session = { token: string; expiresAt: number }

const HOTLINE_DISPLAY = formatPhone(HOTLINE)

// Direct link to /orders/{id}. The page never shows order data without a token bound to this order.
export default function OrderDetailPage() {
  const params = useParams<{ id: string }>()
  const orderId = params.id

  const [phase, setPhase] = useState<Phase>('loading')
  const [order, setOrder] = useState<Order | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [restoreKey, setRestoreKey] = useState(0)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<VerifyFeedback>(null)
  const [notice, setNotice] = useState('')
  const [offlineRetry, setOfflineRetry] = useState<(() => Promise<void>) | null>(null)
  const [lockedUntil, setLockedUntil] = useState<number | null>(null)

  // Restore a stored token for this order (same browser session) if the server still accepts it.
  useEffect(() => {
    let active = true
    void (async () => {
      const stored = readStoredOrderToken(orderId)
      if (!stored) {
        if (active) setPhase('verify')
        return
      }
      const result = await fetchOrderDetail(orderId, stored.token)
      if (!active) return
      if (result.kind === 'ok') {
        setOrder(result.order)
        setSession({ token: stored.token, expiresAt: stored.expiresAt })
        setPhase('ready')
      } else if (result.kind === 'unauthorized') {
        clearStoredOrderToken(orderId)
        setPhase('verify')
      } else if (result.kind === 'offline') {
        setPhase('offline')
      } else {
        setPhase('error')
      }
    })()
    return () => {
      active = false
    }
  }, [orderId, restoreKey])

  // The verified session ends at the server's expires_at: drop the order and ask for the code again.
  useEffect(() => {
    if (!session) return
    const t = setTimeout(
      () => {
        clearStoredOrderToken(orderId)
        setSession(null)
        setOrder(null)
        setFeedback(null)
        setNotice(ORDER_LOOKUP_COPY.sessionEnded)
        setPhase('verify')
      },
      Math.max(0, session.expiresAt - Date.now())
    )
    return () => clearTimeout(t)
  }, [session, orderId])

  const handleLockExpired = useCallback(() => {
    setLockedUntil(null)
    setNotice(ORDER_LOOKUP_COPY.lockEnded)
    setFeedback(null)
    setPhase('verify')
  }, [])

  async function loadDetail(token: string, expiresAt: number) {
    setBusy(true)
    const result = await fetchOrderDetail(orderId, token)
    setBusy(false)
    if (result.kind === 'offline') {
      setOfflineRetry(() => () => loadDetail(token, expiresAt))
      return
    }
    setOfflineRetry(null)
    if (result.kind === 'ok') {
      setOrder(result.order)
      setSession({ token, expiresAt })
      setFeedback(null)
      setPhase('ready')
      return
    }
    clearStoredOrderToken(orderId)
    setFeedback({
      message: result.kind === 'unauthorized' ? ORDER_LOOKUP_COPY.sessionInvalid : ORDER_LOOKUP_COPY.detailError,
      remaining: null,
      key: Date.now(),
    })
  }

  async function submitVerify(phone: string, code: string) {
    // A lock set earlier in this browser session still applies to this phone.
    const storedLock = readStoredLock(phone)
    if (storedLock !== null) {
      setLockedUntil(storedLock)
      setPhase('locked')
      return
    }
    setBusy(true)
    setFeedback(null)
    setNotice('')
    const result = await verifyOrderLookup(phone, code)
    setBusy(false)
    if (result.kind === 'offline') {
      setOfflineRetry(() => () => submitVerify(phone, code))
      return
    }
    setOfflineRetry(null)
    if (result.kind === 'invalid') {
      setFeedback({ message: ORDER_LOOKUP_COPY.wrongCode, remaining: result.remainingAttempts, key: Date.now() })
      return
    }
    if (result.kind === 'locked') {
      if (result.lockedUntil !== null) writeStoredLock(phone, result.lockedUntil)
      setLockedUntil(result.lockedUntil)
      setPhase('locked')
      return
    }
    if (result.kind === 'error') {
      setFeedback({ message: ORDER_LOOKUP_COPY.verifyError, remaining: null, key: Date.now() })
      return
    }
    // The token is bound to the order the server verified. Only use it for this page's order.
    if (result.orderId !== orderId) {
      setFeedback({ message: ORDER_LOOKUP_COPY.wrongCode, remaining: null, key: Date.now() })
      return
    }
    writeStoredOrderToken(orderId, { token: result.token, expiresAt: result.expiresAt })
    await loadDetail(result.token, result.expiresAt)
  }

  const crumbs = [{ label: ORDER_LOOKUP_COPY.title, href: '/orders' }, { label: ORDER_DETAIL_COPY.orderPrefix }]
  const title = ORDER_LOOKUP_COPY.title
  const BODY = 'm-0 text-body leading-[1.6] text-[var(--text-secondary)]'
  const BACK = 'inline-flex min-h-11 items-center self-start text-body font-semibold text-[var(--accent)] underline'
  const back = (
    <Link href="/orders" className={BACK}>
      {ORDER_LOOKUP_COPY.otherOrder}
    </Link>
  )

  if (phase === 'loading') {
    return (
      <OrderPageShell title={title} crumbs={crumbs}>
        <div role="status" className="py-16 text-center text-body text-[var(--text-secondary)]">
          {ORDER_DETAIL_COPY.loading}
        </div>
      </OrderPageShell>
    )
  }

  if (phase === 'verify') {
    return (
      <OrderPageShell title={title} crumbs={crumbs}>
        <div key="verify" className="lk-in flex max-w-[560px] flex-col gap-3">
          {notice ? (
            <div role="status" className="dd-card px-4 py-3 text-body">
              {notice}
            </div>
          ) : null}
          {offlineRetry ? <LookupOfflineNotice onRetry={() => offlineRetry()} /> : null}
          <LookupVerifyPanel
            title={ORDER_LOOKUP_COPY.verifyTitle(maskOrderCode(orderId))}
            askPhone
            busy={busy}
            feedback={feedback}
            onSubmit={(phone, code) => void submitVerify(phone, code)}
            footer={
              <>
                <p className={BODY}>
                  {ORDER_LOOKUP_COPY.forgotCode}{' '}
                  <a href={HOTLINE_TEL} className="price-num inline-flex min-h-11 items-center">
                    {HOTLINE_DISPLAY}
                  </a>
                </p>
                <Link href="/orders" className={BACK}>
                  {ORDER_LOOKUP_COPY.lookupByPhone}
                </Link>
              </>
            }
          />
        </div>
      </OrderPageShell>
    )
  }

  if (phase === 'locked') {
    return (
      <OrderPageShell title={title} crumbs={crumbs}>
        <div key="locked" className="lk-in flex max-w-[560px] flex-col gap-3">
          <LookupLockedPanel lockedUntil={lockedUntil} onExpired={handleLockExpired} />
          {back}
        </div>
      </OrderPageShell>
    )
  }

  if (phase === 'offline') {
    return (
      <OrderPageShell title={title} crumbs={crumbs}>
        <div key="offline" className="lk-in flex max-w-[560px] flex-col gap-3">
          <LookupOfflineNotice
            onRetry={() => {
              setPhase('loading')
              setRestoreKey((k) => k + 1)
            }}
          />
          {back}
        </div>
      </OrderPageShell>
    )
  }

  if (phase === 'error' || !order || !session) {
    return (
      <OrderPageShell title={title} crumbs={crumbs}>
        <div className="dd-card flex max-w-[560px] flex-col items-start gap-3 p-4 md:p-6">
          <h2 className="m-0 text-[20px] md:text-[22px] font-semibold leading-[1.35]">{ORDER_DETAIL_COPY.notFound}</h2>
          <p className={BODY}>{ORDER_LOOKUP_COPY.detailError}</p>
          <Link href="/orders" className="dd-btn dd-btn-solid h-12">
            {ORDER_DETAIL_COPY.lookupAgain}
          </Link>
        </div>
      </OrderPageShell>
    )
  }

  return (
    <OrderPageShell title={title} crumbs={crumbs}>
      <div key="ready" className="lk-in flex flex-col gap-3">
        <OrderDetailView
          order={order}
          token={session.token}
          onOrderChange={setOrder}
          onUnauthorized={() => {
            clearStoredOrderToken(orderId)
            setSession(null)
            setOrder(null)
            setFeedback({ message: ORDER_LOOKUP_COPY.sessionInvalid, remaining: null, key: Date.now() })
            setPhase('verify')
          }}
        />
        {back}
      </div>
    </OrderPageShell>
  )
}
