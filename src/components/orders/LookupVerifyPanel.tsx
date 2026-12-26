'use client'

import { useState, type ReactNode } from 'react'
import { ORDER_LOOKUP_COPY } from '@/lib/content-data'
import { LOOKUP_CODE_LENGTH } from '@/lib/order-lookup'

export type VerifyFeedback = {
  message: string
  remaining: number | null
  // Changes on every failed attempt so the error box re-runs its shake animation.
  key: number
} | null

type Props = {
  title: string
  // Phone is asked here (order detail page) or already known (lookup flow).
  askPhone: boolean
  knownPhone?: string
  busy: boolean
  feedback: VerifyFeedback
  onSubmit: (phone: string, code: string) => void
  footer?: ReactNode
}

const INPUT =
  'w-full rounded-[6px] border border-[var(--border-control)] bg-[var(--bg-card)] px-3 text-[var(--text-primary)] outline-none focus-visible:border-[var(--accent)] focus-visible:shadow-[0_0_0_3px_var(--accent-subtle)]'

// Verify step: the 6-character lookup code (the server decides if it is right).
export function LookupVerifyPanel({ title, askPhone, knownPhone, busy, feedback, onSubmit, footer }: Props) {
  const [phoneInput, setPhoneInput] = useState('')
  const [code, setCode] = useState('')

  const phoneDigits = (askPhone ? phoneInput : (knownPhone ?? '')).replace(/\D/g, '')
  const phoneOk = phoneDigits.length >= 9
  const codeOk = code.length === LOOKUP_CODE_LENGTH
  const canSubmit = !busy && codeOk && (!askPhone || phoneOk)

  return (
    <>
      <section className="dd-card p-4 md:p-6">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (canSubmit) onSubmit(phoneDigits, code)
          }}
        >
          {askPhone ? <p className="m-0 text-body font-semibold">{title}</p> : null}
          {askPhone ? (
            <label className="flex flex-col gap-1 text-body font-semibold">
              {ORDER_LOOKUP_COPY.phoneLabel}
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder={ORDER_LOOKUP_COPY.phonePlaceholder}
                className={`${INPUT} h-12 text-body font-normal`}
              />
            </label>
          ) : null}
          <label className="flex flex-col gap-2 text-[16px] md:text-[18px] font-semibold">
            {ORDER_LOOKUP_COPY.codeLabel}
            <input
              autoFocus
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              inputMode="text"
              maxLength={LOOKUP_CODE_LENGTH}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, LOOKUP_CODE_LENGTH))}
              placeholder={ORDER_LOOKUP_COPY.codePlaceholder}
              aria-describedby={feedback ? 'lookup-code-hint lookup-code-error' : 'lookup-code-hint'}
              aria-invalid={!!feedback}
              className={`${INPUT} h-[60px] text-center text-[22px] md:text-[24px] font-bold uppercase tracking-[0.2em]`}
            />
          </label>
          <p id="lookup-code-hint" className="m-0 text-body leading-[1.6] text-[var(--text-secondary)]">
            {ORDER_LOOKUP_COPY.codeHint}
          </p>

          {feedback ? (
            <div
              id="lookup-code-error"
              key={feedback.key}
              role="alert"
              className="lk-shake rounded-[6px] bg-[var(--accent-subtle)] px-3.5 py-2.5 text-body text-[var(--accent)]"
            >
              {feedback.message}
              {feedback.remaining !== null ? ` ${ORDER_LOOKUP_COPY.remaining(feedback.remaining)}` : null}
            </div>
          ) : null}

          <button type="submit" disabled={!canSubmit} className="dd-btn dd-btn-solid h-14 w-full disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? ORDER_LOOKUP_COPY.verifying : ORDER_LOOKUP_COPY.verifySubmit}
          </button>
        </form>
      </section>
      {footer}
    </>
  )
}
