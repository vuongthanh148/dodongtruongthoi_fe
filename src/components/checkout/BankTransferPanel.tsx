'use client'

import { useEffect, useState } from 'react'
import useSWR from 'swr'
import { BANK_COPY, CONFIRM_COPY, FEEDBACK_COPY } from '@/lib/content-data'
import { HOTLINE, HOTLINE_TEL, SOCIAL_LINKS } from '@/lib/constants'
import { formatPhone, formatVnd } from '@/lib/format'
import { loadSettings } from '@/lib/storefront-api'
import { SWR_KEYS } from '@/lib/swr-keys'
import { cn } from '@/lib/utils'

const COPY_FEEDBACK_MS = 1500

/** Copy button: 44px (48px with `tall`). Copies `text`; `aria` names what is copied. */
export function CopyButton({
  text,
  aria,
  label = CONFIRM_COPY.bank.copy,
  doneLabel = CONFIRM_COPY.bank.copied,
  tall = false,
}: {
  text: string
  aria: string
  label?: string
  doneLabel?: string
  tall?: boolean
}) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), COPY_FEEDBACK_MS)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      // Clipboard can be blocked (permissions, insecure context). Nothing else to do.
    }
  }

  return (
    <button type="button" onClick={handleCopy} aria-label={BANK_COPY.copyAria(aria)} className={cn('dd-btn shrink-0 px-4', tall && 'h-12')}>
      <span aria-live="polite">{copied ? doneLabel : label}</span>
    </button>
  )
}

interface BankTransferPanelProps {
  /** Order total in VND, as the server priced the order. Null when the server gave none: the amount is then not shown. */
  amount: number | null
  /** Transfer memo: the order lookup code. */
  memo: string | null
}

/**
 * Bank details on the order confirmation, for the "Chuyển khoản" method. Account values come from the CMS
 * settings. States: loading, request failed (hotline and Zalo instead), account not filled in yet, ready,
 * and the customer's own "Tôi đã chuyển khoản" note (kept on this device only).
 */
export function BankTransferPanel({ amount, memo }: BankTransferPanelProps) {
  const { data: settings, error, isLoading, mutate } = useSWR(SWR_KEYS.bankSettings, loadSettings, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  })
  const [paid, setPaid] = useState(false)
  const bank = CONFIRM_COPY.bank
  const account = {
    bankName: settings?.bank_name?.trim() ?? '',
    accountName: settings?.bank_account_name?.trim() ?? '',
    accountNumber: settings?.bank_account_number?.trim() ?? '',
  }
  const hasAccount = Boolean(account.bankName && account.accountName && account.accountNumber)
  const phone = formatPhone(HOTLINE)

  const shell = 'dd-card flex flex-col gap-4 p-4 md:p-5'
  const head = (label: string | null, tone: string) => (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="m-0 font-body text-[16px] md:text-[18px] font-semibold leading-[26px]">{bank.title}</h2>
      {label && <span className={cn('rounded-full px-3 py-1 text-[14px] font-bold', tone)}>{label}</span>}
    </div>
  )
  const body = 'm-0 text-body leading-[1.6] text-[var(--text-secondary)]'

  if (error) {
    return (
      <section aria-live="polite" className={cn(shell, 'border-[var(--accent)]')}>
        {head(bank.errorPill, 'bg-[var(--accent-subtle)] text-[var(--accent)]')}
        <p className={body}>{bank.errorBody}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void mutate()} className="dd-btn">
            {bank.retry}
          </button>
          <a href={HOTLINE_TEL} className="dd-btn dd-btn-solid">
            {bank.call(phone)}
          </a>
          <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" className="dd-btn">
            {bank.zalo}
          </a>
        </div>
      </section>
    )
  }

  if (isLoading) {
    return (
      <section aria-busy="true" className={shell}>
        {head(bank.loadingPill, 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)]')}
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <span key={i} className="skel-s block h-5 w-full rounded-[6px]" />
          ))}
        </div>
        <p className={body}>{BANK_COPY.loading}</p>
      </section>
    )
  }

  const pill = paid
    ? { label: BANK_COPY.paidPill, tone: 'bg-[var(--color-success-subtle)] text-[var(--color-success)]' }
    : { label: bank.waiting, tone: 'bg-[var(--gold-subtle)] text-[var(--text-primary)]' }

  if (!hasAccount) {
    return (
      <section className={shell}>
        {head(pill.label, pill.tone)}
        <p className={body}>{BANK_COPY.pending}</p>
        <div className="flex min-h-11 items-center justify-between gap-3 border-t border-[var(--border-soft)]">
          <span className="text-body text-[var(--text-muted-strong)]">{bank.amount}</span>
          {amount !== null ? (
            <span className="price-num text-[16px] md:text-[18px]">{formatVnd(amount)}</span>
          ) : (
            <span className="text-right text-body font-semibold">{FEEDBACK_COPY.totalUnknown}</span>
          )}
        </div>
      </section>
    )
  }

  const rows: { label: string; value: string; copy?: string }[] = [
    { label: bank.bank, value: account.bankName },
    { label: bank.number, value: account.accountNumber, copy: account.accountNumber },
    { label: bank.holder, value: account.accountName },
    amount !== null
      ? { label: bank.amount, value: formatVnd(amount), copy: String(amount) }
      : { label: bank.amount, value: FEEDBACK_COPY.totalUnknown },
    { label: bank.memo, value: memo ?? '', copy: memo ?? undefined },
  ]

  return (
    <section className={shell}>
      {head(pill.label, pill.tone)}
      <dl className="m-0">
        {rows.map((row) => (
          <div key={row.label} className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-[var(--border-soft)] py-0.5">
            <dt className="text-body text-[var(--text-muted-strong)]">{row.label}</dt>
            <dd className="m-0 flex min-w-0 items-center gap-2 text-right text-body font-semibold tabular-nums">
              <span className="min-w-0 break-words">{row.value}</span>
              {row.copy && <CopyButton text={row.copy} aria={row.label} />}
            </dd>
          </div>
        ))}
      </dl>
      {paid ? (
        <div role="status" className="rounded-[8px] bg-[var(--color-success-subtle)] p-3.5">
          <p className="m-0 text-body font-semibold text-[var(--color-success)]">{BANK_COPY.paidTitle}</p>
          <p className="m-0 mt-1 text-[14px] leading-[1.5] text-[var(--text-secondary)]">{BANK_COPY.paidBody}</p>
        </div>
      ) : (
        <button type="button" onClick={() => setPaid(true)} className="dd-btn">
          {BANK_COPY.paidButton}
        </button>
      )}
    </section>
  )
}
