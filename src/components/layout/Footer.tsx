'use client'

import Link from 'next/link'
import { IconFacebook, IconMessenger, IconTiktok, IconZalo } from '@/components/icons'
import { Container } from '@/components/layout/Container'
import { FooterStrip } from '@/components/theme/seasonal/FooterStrip'
import { FooterOrnaments } from '@/components/theme/seasonal/FooterOrnaments'
import { FxToggle } from '@/components/theme/seasonal/FxToggle'
import { ContactBubbles } from '@/components/ui/ContactBubbles'
import { BASE_2, HOTLINE, HOTLINE_TEL, LEGAL_ENTITY, SITE_NAME, SOCIAL_LINKS, STORES } from '@/lib/constants'
import { formatPhone } from '@/lib/format'
import { POLICY_LINKS } from '@/lib/policies'

const SUPPORT_LINKS = [
  { label: 'Tra cứu đơn', href: '/orders' },
  { label: 'Hướng dẫn mua hàng', href: '/how-to-buy' },
  { label: 'Câu hỏi thường gặp', href: '/faq' },
  { label: 'Chính sách', href: '/policies' },
]

const SOCIALS = [
  { Icon: IconZalo, href: SOCIAL_LINKS.zalo, label: 'Zalo' },
  { Icon: IconMessenger, href: SOCIAL_LINKS.messenger, label: 'Messenger' },
  { Icon: IconFacebook, href: SOCIAL_LINKS.facebook, label: 'Facebook' },
  { Icon: IconTiktok, href: SOCIAL_LINKS.tiktok, label: 'TikTok' },
]

/** contactBar={false} on pages that have their own bottom action bar. strip={false} drops the seasonal ornament band above the footer (checkout). */
export function Footer({ contactBar = true, strip = true }: { contactBar?: boolean; strip?: boolean }) {
  return (
    <>
    {strip && <FooterStrip />}
    <footer className="dd-bar-foot on-dark mt-6 bg-[var(--bg-dark)] text-[var(--text-on-dark)] md:mt-8">
      <FooterOrnaments />
      <Container className="relative grid gap-2 py-4 text-[14px] leading-[1.6] md:gap-6 md:py-6 md:leading-[1.8] md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="font-accent text-[18px] md:text-[22px] font-semibold text-[var(--gold)]">{SITE_NAME}</div>
          <div>Showroom: {STORES[0].address}</div>
          <div>{BASE_2.label}: {BASE_2.place}</div>
          <div>{STORES[0].hours}</div>
          <div className="flex flex-wrap gap-x-6">
          <a href={STORES[0].mapUrl} target="_blank" rel="noreferrer" className="dd-link underline">
            Chỉ đường đến {BASE_2.label}
          </a>
          {/* phones: the info bar link is hidden there, so the effects toggle lives here (seasonal themes only) */}
          <div className="md:hidden">
            <FxToggle className="dd-link" />
          </div>
          </div>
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
        <div className="flex flex-col items-start md:gap-2">
          <a href={HOTLINE_TEL} className="dd-link text-[18px] md:text-[22px] font-bold text-[var(--gold)]">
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
        <Container className="relative flex flex-col gap-1.5 py-3 text-[12px] leading-[1.5] md:gap-3 md:py-3.5 md:leading-[1.7] text-[var(--text-on-dark-muted)] md:flex-row md:items-end md:justify-between">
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
    </>
  )
}
