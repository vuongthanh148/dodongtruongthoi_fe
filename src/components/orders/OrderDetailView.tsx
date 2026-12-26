'use client'

import { useState } from 'react'
import { OrderLines } from '@/components/checkout/OrderLines'
import { cancelOrder, OrderApiError } from '@/lib/storefront-api'
import { clearStoredOrderToken, maskAddress, maskName, maskPhone } from '@/lib/order-lookup'
import { ORDER_DETAIL_COPY, ORDER_LOOKUP_COPY } from '@/lib/content-data'
import { formatVnd } from '@/lib/format'
import type { Order } from '@/lib/types'
import { ContactActions } from './ContactActions'
import { OrderStepper } from './OrderStepper'

const PANEL = 'dd-card flex flex-col gap-4 p-4 md:p-5'
const H2 = 'm-0 font-body text-[16px] md:text-[18px] font-semibold leading-[26px]'
const BODY = 'm-0 text-body leading-[1.6] text-[var(--text-secondary)]'

// Shown after a successful verify (both the lookup flow and /orders/[id]). Address and phone stay
// partly masked; the token gates access, the masking is presentation only.
export function OrderDetailView({
  order,
  token,
  onOrderChange,
  onUnauthorized,
}: {
  order: Order
  token: string
  onOrderChange: (order: Order) => void
  onUnauthorized: () => void
}) {
  const [confirmingCancel, setConfirmingCancel] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState('')

  const code = order.id.slice(0, 8).toUpperCase()
  const cancelled = order.status === 'cancelled'
  const canCancel = order.status === 'pending_confirm' || order.status === 'confirmed'
  const date = new Date(order.createdAt).toLocaleDateString('vi-VN', { year: 'numeric', month: '2-digit', day: '2-digit' })

  async function handleCancel() {
    setCancelling(true)
    setCancelError('')
    try {
      const updated = await cancelOrder(order.id, token)
      setConfirmingCancel(false)
      onOrderChange(updated)
    } catch (err) {
      if (err instanceof OrderApiError && err.status === 401) {
        // Token rejected for this order: the parent drops it and asks for the code again.
        clearStoredOrderToken(order.id)
        setConfirmingCancel(false)
        onUnauthorized()
        return
      }
      setCancelError(
        err instanceof OrderApiError && err.status === 409 ? ORDER_DETAIL_COPY.cancelNotAllowed : ORDER_DETAIL_COPY.cancelFailed
      )
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div className="grid items-start gap-3 md:gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="flex min-w-0 flex-col gap-3">
        <section className={`${PANEL} gap-5 md:p-6 ${cancelled ? 'border-[var(--accent)]' : ''}`}>
          {cancelled ? (
            <div>
              <h2 className="m-0 font-body text-[20px] font-bold leading-[1.35] text-[var(--accent)] md:text-[26px]">{ORDER_DETAIL_COPY.cancelledTitle}</h2>
              <p className={`${BODY} mt-1`}>{ORDER_DETAIL_COPY.cancelledBody}</p>
            </div>
          ) : (
            <>
              <div>
                <h2 className="m-0 font-body text-[20px] font-bold leading-[1.35] text-[var(--accent)] md:text-[26px]">
                  {ORDER_LOOKUP_COPY.statusTitle[order.status] ?? order.status}
                </h2>
                <p className={`${BODY} mt-1`}>{ORDER_LOOKUP_COPY.statusSay[order.status]}</p>
              </div>
              <OrderStepper status={order.status} />
            </>
          )}
          <p className="m-0 text-[14px] tabular-nums text-[var(--text-muted-strong)]">
            {ORDER_DETAIL_COPY.orderPrefix} {code} · {ORDER_DETAIL_COPY.placedOn(date)}
          </p>
        </section>

        <section className={PANEL}>
          <h2 className={H2}>{ORDER_LOOKUP_COPY.itemsTitle}</h2>
          <div>
            <OrderLines items={order.items} amounts={{ kind: 'server' }} ruled />
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-[var(--border)] pt-2">
            <b className="text-body">{ORDER_LOOKUP_COPY.total}</b>
            <span className="price-num text-[20px] md:text-[22px]">{formatVnd(order.totalAmount)}</span>
          </div>
        </section>
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <section className={PANEL}>
          <h2 className={H2}>{ORDER_LOOKUP_COPY.supportTitle}</h2>
          <ContactActions />
        </section>

        <section className={PANEL}>
          <h2 className={H2}>{ORDER_LOOKUP_COPY.addressTitle}</h2>
          <p className={BODY}>
            {order.customerName ? maskName(order.customerName) : ORDER_DETAIL_COPY.customerFallback} · {maskPhone(order.phone)}
            <br />
            {order.address ? maskAddress(order.address) : ORDER_DETAIL_COPY.noAddress}
          </p>
          {order.note ? <p className="m-0 text-[14px] italic text-[var(--text-secondary)]">{order.note}</p> : null}
          <p className="m-0 text-[14px] leading-5 text-[var(--text-secondary)]">{ORDER_LOOKUP_COPY.addressNote}</p>
        </section>

        {canCancel && !confirmingCancel ? (
          <button
            type="button"
            onClick={() => {
              setCancelError('')
              setConfirmingCancel(true)
            }}
            className="dd-btn h-12"
          >
            {ORDER_LOOKUP_COPY.cancelOrder}
          </button>
        ) : null}

        {canCancel && confirmingCancel ? (
          <section className={`${PANEL} border-[var(--accent)]`} role="group" aria-label={ORDER_LOOKUP_COPY.cancelAsk}>
            <h2 className={H2}>{ORDER_LOOKUP_COPY.cancelAsk}</h2>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setCancelError('')
                  setConfirmingCancel(false)
                }}
                disabled={cancelling}
                className="dd-btn dd-btn-solid h-12 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {ORDER_LOOKUP_COPY.cancelKeep}
              </button>
              <button type="button" onClick={handleCancel} disabled={cancelling} className="dd-btn h-12 disabled:cursor-not-allowed disabled:opacity-50">
                {cancelling ? ORDER_DETAIL_COPY.cancelling : ORDER_LOOKUP_COPY.cancelYes}
              </button>
            </div>
          </section>
        ) : null}

        {cancelError ? (
          <div role="alert" className="text-body text-[var(--accent)]">
            {cancelError}
          </div>
        ) : null}
      </div>
    </div>
  )
}
