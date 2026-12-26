'use client'

import Link from 'next/link'
import { BankTransferPanel, CopyButton } from '@/components/checkout/BankTransferPanel'
import { OrderLines } from '@/components/checkout/OrderLines'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Container } from '@/components/layout/Container'
import { Footer } from '@/components/layout/Footer'
import { DeskHeader } from '@/components/layout/Header'
import { PageHead } from '@/components/layout/PageHead'
import { TopBar } from '@/components/layout/TopBar'
import type { PaymentMethod } from '@/lib/checkout-address'
import { HOTLINE } from '@/lib/constants'
import { CART_COPY, CONFIRM_COPY, FEEDBACK_COPY } from '@/lib/content-data'
import { formatPhone, formatVnd } from '@/lib/format'
import { maskPhone } from '@/lib/order-lookup'
import type { CartItem } from '@/lib/types'

interface Props {
  /** The lines of the order. Their unitPrice is what the server returned, and is read only when showLineAmounts. */
  items: CartItem[]
  showLineAmounts: boolean
  /** The customer's own number as they gave it. */
  phone: string
  /** Returned once by the create response; the backend never returns it again. */
  lookupCode: string | null
  paymentMethod: PaymentMethod
  /** Total from the server's response; null when the response had no valid total (nothing is invented). */
  total: number | null
  /** The server total differs from the one shown when the customer pressed order. */
  totalChanged: boolean
}

export function OrderConfirmation({ items, showLineAmounts, phone, lookupCode, paymentMethod, total, totalChanged }: Props) {
  const hotline = formatPhone(HOTLINE)
  const masked = phone.replace(/\D/g, '').length >= 7 ? maskPhone(phone) : null
  const steps = CONFIRM_COPY.next[paymentMethod](masked)

  return (
    <div className="paper dd-page flex min-h-screen flex-col bg-[var(--bg-page)]">
      <DeskHeader />
      <TopBar />
      <Breadcrumbs items={[{ label: 'Trang chủ', href: '/' }, { label: CONFIRM_COPY.crumb }]} />
      <PageHead title={CONFIRM_COPY.title} />
      <Container>
        <div className="grid items-start gap-3 md:gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
          <div className="flex min-w-0 flex-col gap-3">
            {lookupCode && (
              <section className="dd-card flex flex-col gap-4 border-[var(--border-gold,var(--border))] p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-body">{CONFIRM_COPY.codeLabel}</div>
                    <div className="text-[34px] font-bold leading-[1.3] tracking-[0.12em] tabular-nums text-[var(--accent)] md:text-[40px]">
                      {lookupCode}
                    </div>
                  </div>
                  <CopyButton text={lookupCode} aria={CONFIRM_COPY.codeLabel} label={CONFIRM_COPY.copy} doneLabel={CONFIRM_COPY.bank.copied} tall />
                </div>
                <p className="m-0 text-body font-semibold leading-[1.6]">{CONFIRM_COPY.reminder(hotline)}</p>
              </section>
            )}
            <section className="dd-card flex flex-col gap-4 p-4 md:p-5">
              <h2 className="m-0 font-body text-[16px] md:text-[18px] font-semibold leading-[26px]">{CONFIRM_COPY.nextTitle}</h2>
              <ol className="m-0 flex list-none flex-col gap-3 p-0">
                {steps.map((t, i) => (
                  <li key={t} className="flex items-center gap-3 text-body leading-6">
                    <b className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--accent)] text-[var(--on-accent,var(--primitive-ivory-50))]">{i + 1}</b>
                    {t}
                  </li>
                ))}
              </ol>
            </section>
            {paymentMethod === 'transfer' && <BankTransferPanel amount={total} memo={lookupCode} />}
          </div>

          <div className="flex min-w-0 flex-col gap-3">
            <section className="dd-card flex flex-col gap-2 p-4 md:p-5">
              <h2 className="m-0 font-body text-[16px] md:text-[18px] font-semibold leading-[26px]">{CONFIRM_COPY.itemsTitle}</h2>
              <OrderLines items={items} amounts={showLineAmounts ? { kind: 'server' } : { kind: 'hidden' }} ruled />
              {total !== null ? (
                <div className="flex items-baseline justify-between gap-3 border-t border-[var(--border)] pt-2">
                  <b className="text-body">{CART_COPY.total}</b>
                  <span className="price-num text-[20px] md:text-[22px]">{formatVnd(total)}</span>
                </div>
              ) : (
                <p className="m-0 border-t border-[var(--border)] pt-2 text-body font-semibold leading-6">{FEEDBACK_COPY.totalUnknown}</p>
              )}
              {totalChanged && (
                <p role="status" className="m-0 text-body leading-6 text-[var(--text-secondary)]">
                  {FEEDBACK_COPY.totalUpdated}
                </p>
              )}
            </section>
            <Link href="/orders" className="dd-btn dd-btn-solid h-12">
              {CONFIRM_COPY.track}
            </Link>
            <Link href="/" className="dd-btn h-12">
              {CONFIRM_COPY.home}
            </Link>
          </div>
        </div>
      </Container>
      <div className="flex-1" />
      <Footer />
    </div>
  )
}
