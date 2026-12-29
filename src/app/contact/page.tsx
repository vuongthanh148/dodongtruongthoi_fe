'use client'

import Link from 'next/link'
import { useId, useState } from 'react'
import { Container } from '@/components/layout/Container'
import { PageHead } from '@/components/layout/PageHead'
import { ContentPageShell } from '@/components/content/ContentPageShell'
import { MapEmbed } from '@/components/ui/MapEmbed'
import { CONTACT_COPY, CONTENT_PAGE_META } from '@/lib/content-data'
import { HOTLINE, HOTLINE_TEL, LEGAL_ENTITY, SHOP_EMAIL, SOCIAL_LINKS, STORES } from '@/lib/constants'
import { formatPhone } from '@/lib/format'
import { submitContactMessage } from '@/lib/storefront-api'

type ContactFieldErrors = { name?: string; phone?: string; message?: string }

const SUPPORT_LINKS = [
  ['Tra cứu đơn hàng', '/orders'],
  ['Hướng dẫn mua hàng', '/how-to-buy'],
  ['Câu hỏi thường gặp', '/faq'],
] as const

const INPUT =
  'brand-focus min-h-12 w-full rounded-md border border-[var(--border-control)] bg-[var(--bg-card)] px-3.5 text-body text-[var(--text-primary)] outline-none'

function Field({
  label,
  error,
  hint,
  className = '',
  children,
}: {
  label: string
  error?: string
  hint?: string
  className?: string
  children: (ids: { id: string; describedBy?: string }) => React.ReactNode
}) {
  const id = useId()
  const note = error ?? hint
  return (
    <div className={`flex min-w-0 flex-col gap-1 ${className}`}>
      <label htmlFor={id} className="text-body font-medium text-[var(--text-secondary)]">
        {label}
      </label>
      {children({ id, describedBy: note ? `${id}n` : undefined })}
      {note ? (
        <span id={`${id}n`} className={`text-[14px] ${error ? 'text-[var(--color-error)]' : 'text-[var(--text-muted-strong)]'}`}>
          {note}
        </span>
      ) : null}
    </div>
  )
}

export default function ContactPage() {
  const [sent, setSent] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  const store = STORES[0]
  const hotline = formatPhone(HOTLINE)
  // Phone, Zalo, showroom, Cơ sở 2 (the design). On phones the first two are the big buttons above, so the list starts at the showroom.
  const cards = [
    { k: 'Gọi điện', v: hotline, d: '', cta: 'Gọi ngay', href: HOTLINE_TEL, phoneHidden: true },
    { k: 'Zalo', v: hotline, d: 'Gửi ảnh tường để được tư vấn.', cta: 'Nhắn Zalo', href: SOCIAL_LINKS.zalo, phoneHidden: true },
    { k: 'Showroom', v: 'Làng Đại Bái', d: 'Gia Bình, Bắc Ninh. Mở 24/24.', cta: 'Gọi showroom', href: HOTLINE_TEL, phoneHidden: false },
    { k: 'Cơ sở 2', v: 'Thượng Vũ', d: 'An Bình, Thuận Thành, Bắc Ninh.', cta: 'Chỉ đường', href: store.mapUrl, phoneHidden: false },
  ]

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (sending) return

    const payload = { name: name.trim(), phone: phone.trim(), message: message.trim() }
    const nextErrors: ContactFieldErrors = {}
    if (!payload.name) nextErrors.name = CONTACT_COPY.nameRequired
    if (!payload.phone) nextErrors.phone = CONTACT_COPY.phoneRequired
    if (!payload.message) nextErrors.message = CONTACT_COPY.messageRequired

    setFieldErrors(nextErrors)
    setSubmitError(null)
    if (Object.keys(nextErrors).length > 0) return

    setSending(true)
    const result = await submitContactMessage(payload)
    setSending(false)

    if (result.ok) {
      setName('')
      setPhone('')
      setMessage('')
      setSent(true)
      return
    }
    setSubmitError(result.status === 400 && result.message ? result.message : CONTACT_COPY.failed)
  }

  return (
    <ContentPageShell topTitle={CONTENT_PAGE_META.contact.topTitle} crumbs={CONTENT_PAGE_META.contact.crumbs} withVisit={false}>
      <PageHead title={CONTACT_COPY.title} />
      <Container className="w-full pb-8 md:pb-10">
        {/* Phones: the two big buttons replace the first two cards. */}
        <div className="mb-2 grid grid-cols-2 gap-2 md:hidden">
          <a href={HOTLINE_TEL} className="dd-btn dd-btn-solid !min-h-14 flex-col !gap-0">
            Gọi ngay
            <span className="font-normal">{hotline}</span>
          </a>
          <a
            href={SOCIAL_LINKS.zalo}
            target="_blank"
            rel="noreferrer"
            className="dd-btn !min-h-14 flex-col !gap-0 !border-[var(--brand-zalo)] !bg-[var(--brand-zalo)] !text-white"
          >
            Nhắn Zalo
            <span className="font-normal">Gửi ảnh tường</span>
          </a>
        </div>

        <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0 md:grid-cols-2 md:gap-3 lg:grid-cols-4">
          {cards.map((c) => (
            <li
              key={c.k}
              className={`dd-card flex h-full items-center justify-between gap-3 px-3 py-2 md:flex-col md:items-start md:justify-between md:gap-1 md:p-3.5 ${c.phoneHidden ? 'max-md:hidden' : ''}`}
            >
              <span className="min-w-0">
                <span className="block text-[14px] leading-5 text-[var(--text-muted-strong)] md:text-[16px] md:leading-6">{c.k}</span>
                <span className="block text-[15px] font-bold leading-6 md:text-[18px]">{c.v}</span>
                {c.d ? <span className="block text-body leading-5 text-[var(--text-secondary)]">{c.d}</span> : null}
              </span>
              <a
                href={c.href}
                {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
                className="dd-btn shrink-0 md:mt-2 md:self-stretch"
              >
                {c.cta}
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-3 grid grid-cols-1 items-stretch gap-3 md:mt-4 md:gap-6 lg:grid-cols-[minmax(0,1fr)_520px]">
          {/* The embed pin and "Chỉ đường" both point at Cơ sở 2 (Thượng Vũ). */}
          {/* The caption is a bar above the map, so it never covers Google's controls or attribution. */}
          <figure className="m-0 flex h-[192px] flex-col overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--bg-card)] md:h-[272px] lg:h-auto lg:min-h-[352px]">
            <figcaption className="px-3 py-1.5 text-[14px] leading-5 font-semibold">Cơ sở 2, Thượng Vũ</figcaption>
            <div className="min-h-0 flex-1">
              <MapEmbed src={store.mapEmbedUrl} title={CONTACT_COPY.mapTitle()} height="100%" radius={0} className="!border-x-0 !border-b-0" />
            </div>
          </figure>

          <div className="dd-card p-3 md:p-6">
            {sent ? (
              <div className="lk-in py-6 text-center" role="status">
                <h2 className="m-0 font-body text-[16px] md:text-[18px] font-semibold">{CONTACT_COPY.successTitle}</h2>
                <p className="m-0 mt-2 text-body text-[var(--text-secondary)]">{CONTACT_COPY.successBody}</p>
                <button type="button" onClick={() => setSent(false)} className="dd-btn mt-4">
                  {CONTACT_COPY.sendAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <h2 className="m-0 font-body text-[16px] md:text-[18px] font-semibold leading-snug">{CONTACT_COPY.formTitle}</h2>
                <p className="m-0 mb-3 mt-0.5 text-body text-[var(--text-secondary)]">
                  Cần trả lời nhanh thì gọi hoặc{' '}
                  <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-[var(--accent)] underline">
                    nhắn Zalo
                  </a>
                  .
                </p>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <Field label={CONTACT_COPY.nameLabel} error={fieldErrors.name}>
                    {({ id, describedBy }) => (
                      <input
                        id={id}
                        required
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={CONTACT_COPY.namePlaceholder}
                        aria-invalid={fieldErrors.name ? true : undefined}
                        aria-describedby={describedBy}
                        className={INPUT}
                      />
                    )}
                  </Field>
                  <Field label={CONTACT_COPY.phoneLabel} error={fieldErrors.phone}>
                    {({ id, describedBy }) => (
                      <input
                        id={id}
                        required
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={CONTACT_COPY.phonePlaceholder}
                        aria-invalid={fieldErrors.phone ? true : undefined}
                        aria-describedby={describedBy}
                        className={INPUT}
                      />
                    )}
                  </Field>
                  <Field label={CONTACT_COPY.messageLabel} error={fieldErrors.message} hint="Mẫu tranh, kích thước cần hỏi." className="md:col-span-2">
                    {({ id, describedBy }) => (
                      <textarea
                        id={id}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={4}
                        aria-invalid={fieldErrors.message ? true : undefined}
                        aria-describedby={describedBy}
                        className={`${INPUT} resize-none py-3`}
                      />
                    )}
                  </Field>
                </div>
                {submitError ? (
                  <div role="alert" className="mt-3 text-body text-[var(--color-error)]">
                    {submitError}
                  </div>
                ) : null}
                <button type="submit" disabled={sending} className="dd-btn dd-btn-solid mt-3 !min-h-12 w-full disabled:cursor-not-allowed disabled:opacity-45 md:w-[200px]">
                  {sending ? CONTACT_COPY.submitting : CONTACT_COPY.submit}
                </button>
              </form>
            )}
          </div>
        </div>

        <nav aria-label="Hỗ trợ" className="mt-3 grid grid-cols-1 gap-2 md:mt-4 md:grid-cols-3 md:gap-3">
          {SUPPORT_LINKS.map(([title, href]) => (
            <Link key={href} href={href} className="dd-card flex min-h-12 items-center justify-between px-3 text-body font-semibold">
              {title}
              <span aria-hidden="true" className="text-[var(--accent)]">→</span>
            </Link>
          ))}
        </nav>

        {/* Kept from the old page: legal address and e-mail. */}
        <p className="m-0 mt-4 text-[14px] leading-[1.6] text-[var(--text-muted-strong)]">
          {CONTACT_COPY.registeredLabel}: {LEGAL_ENTITY.registeredAddress}. {CONTACT_COPY.emailLabel}: {SHOP_EMAIL}.
        </p>
      </Container>
    </ContentPageShell>
  )
}
