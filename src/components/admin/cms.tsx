'use client'

import type { ReactNode } from 'react'

// Shared pieces of the CMS screens designed on 22/12/2026: card, section heading, switch, buttons, inputs.

export const CMS_INPUT =
  'h-11 w-full rounded-md border border-[var(--admin-border)] bg-[var(--admin-surface)] px-3 text-[15px] text-[var(--admin-ink)]'
export const CMS_BTN =
  'inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[var(--admin-border)] bg-[var(--admin-surface)] px-4 text-[14px] font-semibold text-[var(--admin-ink)] no-underline'
export const CMS_BTN_PRIMARY =
  'inline-flex h-11 !min-w-[120px] items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[var(--admin-primary)] bg-[var(--admin-primary)] px-4 text-[14px] font-semibold text-white'
export const CMS_BTN_DANGER = `${CMS_BTN} !text-[var(--admin-danger)]`

/** Title line of a <details> block, with an arrow that turns when it is open. */
export const CMS_SUMMARY =
  "flex min-h-11 cursor-pointer list-none items-center justify-between text-[16px] font-semibold after:text-[14px] after:content-['▾'] in-open:after:content-['▴'] [&::-webkit-details-marker]:hidden"

export function CmsCard({ title, sub, children, className = '' }: { title?: string; sub?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`grid min-w-0 gap-3.5 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-surface)] p-3.5 md:p-5 ${className}`}>
      {title ? (
        <div>
          <h2 className="m-0 text-[17px] font-semibold text-[var(--admin-ink)]">{title}</h2>
          {sub ? <p className="m-0 mt-0.5 text-[14px] leading-normal text-[var(--admin-muted)]">{sub}</p> : null}
        </div>
      ) : null}
      {children}
    </section>
  )
}

export function CmsField({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: ReactNode }) {
  return (
    <label className="grid min-w-0 content-start gap-1.5 text-[14px] text-[var(--admin-ink-2)]">
      <span className="font-semibold">
        {label}
        {required ? <span className="text-[var(--admin-danger)]"> *</span> : null}
      </span>
      {children}
      {hint ? <span className="text-[14px] text-[var(--admin-muted)]">{hint}</span> : null}
    </label>
  )
}

/** Green when on, with the state written next to it: colour is never the only signal. */
export function CmsSwitch({
  on,
  label,
  onChange,
  disabled,
  textFirst = false,
}: {
  on: boolean
  label: string
  onChange: (next: boolean) => void
  disabled?: boolean
  textFirst?: boolean
}) {
  return (
    <span className={`inline-flex min-h-11 shrink-0 items-center gap-2 ${textFirst ? 'flex-row-reverse' : ''}`}>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!on)}
        className={`adm-switch flex h-6 w-10 cursor-pointer items-center rounded-full border-0 p-0.5 ${
          on ? 'justify-end bg-[var(--admin-ok)]' : 'justify-start bg-[var(--admin-muted)]'
        }`}
      >
        <span aria-hidden="true" className="block h-5 w-5 rounded-full bg-white" />
      </button>
      <span className={`text-[14px] font-semibold ${on ? 'text-[var(--admin-ok)]' : 'text-[var(--admin-muted)]'}`}>{on ? 'Đang hiện' : 'Đang ẩn'}</span>
    </span>
  )
}

/** Title and explanation on the left, switch on the right. */
export function CmsSwitchRow({ title, sub, first, ...control }: { title: string; sub: string; first?: boolean; on: boolean; onChange: (next: boolean) => void }) {
  return (
    <div className={`flex items-center justify-between gap-3 ${first ? '' : 'border-t border-[var(--admin-border-soft)] pt-3.5'}`}>
      <div className="min-w-0">
        <div className="text-[15px] font-semibold text-[var(--admin-ink)]">{title}</div>
        <div className="text-[14px] leading-normal text-[var(--admin-muted)]">{sub}</div>
      </div>
      <CmsSwitch textFirst label={title} {...control} />
    </div>
  )
}
