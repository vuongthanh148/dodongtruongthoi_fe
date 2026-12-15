'use client'

import Link from 'next/link'
import { IconFacebook, IconMessenger, IconTiktok, IconZalo } from '@/components/icons'
import { Container } from '@/components/layout/Container'
import { ContactBubbles } from '@/components/ui/ContactBubbles'
import { BASE_2, HOTLINE, HOTLINE_TEL, LEGAL_ENTITY, SITE_NAME, SOCIAL_LINKS, STORES } from '@/lib/constants'
import { formatPhone } from '@/lib/format'
import { POLICY_LINKS } from '@/lib/policies'

const SUPPORT_LINKS = [
  { label: 'Tra cứu đơn', href: '/orders' },
  { label: 'Hướng dẫn mua hàng', href: '/huong-dan-mua-hang' },
  { label: 'Câu hỏi thường gặp', href: '/faq' },
  { label: 'Chính sách', href: '/chinh-sach' },
]

const SOCIALS = [
  { Icon: IconZalo, href: SOCIAL_LINKS.zalo, label: 'Zalo' },
  { Icon: IconMessenger, href: SOCIAL_LINKS.messenger, label: 'Messenger' },
  { Icon: IconFacebook, href: SOCIAL_LINKS.facebook, label: 'Facebook' },
  { Icon: IconTiktok, href: SOCIAL_LINKS.tiktok, label: 'TikTok' },
]

/** contactBar={false} on pages that have their own bottom action bar. */
export function Footer({ contactBar = true }: { contactBar?: boolean }) {
  return (
    <footer className="mt-6 bg-[var(--bg-dark)] text-[var(--text-on-dark)] md:mt-8">
      <Container className="grid gap-6 py-6 text-[14px] leading-[1.8] md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="font-accent text-[22px] font-semibold text-[var(--gold)]">{SITE_NAME}</div>
          <div>Showroom: {STORES[0].address}</div>
          <div>{BASE_2.label}: {BASE_2.place}</div>
          <div>{STORES[0].hours}</div>
          <a href={STORES[0].mapUrl} target="_blank" rel="noreferrer" className="dd-link underline">
            Chỉ đường đến {BASE_2.label}
          </a>
        </div>
        <div className="grid grid-cols-2 content-start items-start gap-x-4 md:grid-cols-1 lg:grid-cols-2">
          {SUPPORT_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="dd-link hover:text-[var(--gold)]">
              {l.label}
            </Link>
          ))}
          {POLICY_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="dd-link hover:text-[var(--gold)]">
              {l.title}
            </Link>
          ))}
        </div>
        <div className="flex flex-col items-start gap-2">
          <a href={HOTLINE_TEL} className="dd-link text-[22px] font-bold text-[var(--gold)]">
            Hotline {formatPhone(HOTLINE)}
          </a>
          <div className="flex flex-wrap gap-2">
            {SOCIALS.map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="grid h-11 w-11 place-items-center rounded-full border border-[var(--text-on-dark-subtle)] hover:border-[var(--gold)]"
              >
                <Icon size={20} />
              </a>
            ))}
          </div>
        </div>
      </Container>

      <div className="border-t border-[var(--border-on-dark)]">
        <Container className="flex flex-col gap-3 py-3.5 text-[12px] leading-[1.7] text-[var(--text-on-dark-muted)] md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col">
            <span className="font-semibold">{LEGAL_ENTITY.name}</span>
            <span>Đơn vị vận hành website dodong.store dưới thương hiệu {SITE_NAME}.</span>
            <span>Mã số hộ kinh doanh: {LEGAL_ENTITY.taxCode}</span>
            <span>Mã số đăng ký hộ kinh doanh: {LEGAL_ENTITY.registrationNumber}</span>
            <span>Địa chỉ đăng ký: {LEGAL_ENTITY.registeredAddress}</span>
          </div>
          <span className="shrink-0">© 2026 {SITE_NAME}</span>
        </Container>
      </div>
      <ContactBubbles bar={contactBar} />
    </footer>
  )
}
