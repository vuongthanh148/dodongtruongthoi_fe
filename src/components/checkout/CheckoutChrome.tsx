import { IconPhone } from '@/components/icons'
import { Container } from '@/components/layout/Container'
import { Logo } from '@/components/layout/Logo'
import { HOTLINE, HOTLINE_TEL, LEGAL_ENTITY, SITE_NAME } from '@/lib/constants'
import { CHECKOUT_COPY } from '@/lib/content-data'
import { formatPhone } from '@/lib/format'
import { PRIVACY_LINK } from '@/lib/policies'
import Link from 'next/link'

// Quiet header for the ordering step: dark band, logo, hotline. No search, no menu, no cart.
export function CheckoutHeader() {
  const phone = formatPhone(HOTLINE)
  return (
    <header className="border-b border-[var(--nav-rule,var(--border))]">
      <div aria-hidden="true" className="dd-bar h-2 bg-[var(--bg-dark)]" />
      <Container className="flex h-14 items-center justify-between gap-3 md:h-16">
        <Logo size="sm" tagline="none" />
        <a
          href={HOTLINE_TEL}
          aria-label={`${CHECKOUT_COPY.hotline} ${phone}`}
          className="price-num inline-flex min-h-11 min-w-11 items-center justify-center gap-2 text-[14px] no-underline md:text-[18px]"
        >
          <IconPhone size={20} color="var(--accent)" />
          <span className="hidden md:inline">{CHECKOUT_COPY.hotline} </span>
          {phone}
        </a>
      </Container>
    </header>
  )
}

// Quiet footer: address and the two policy links, plus the legal business lines the site requires.
export function CheckoutFooter() {
  const link = 'inline-flex min-h-11 items-center'
  return (
    <footer className="dd-bar-foot on-dark mt-6 bg-[var(--bg-dark)] text-body text-[var(--text-on-dark)] md:mt-8">
      <Container className="flex flex-wrap items-center justify-between gap-x-6 py-2">
        <span>{CHECKOUT_COPY.footerAddress}</span>
        <span className="flex flex-wrap gap-x-6">
          <Link href="/policies" className={link}>
            {CHECKOUT_COPY.footerPolicy}
          </Link>
          <Link href={PRIVACY_LINK.href} className={link}>
            {CHECKOUT_COPY.footerPrivacy}
          </Link>
        </span>
      </Container>
      <div className="border-t border-[var(--border-on-dark)]">
        <Container className="relative flex flex-col py-3 text-[14px] leading-[1.7] text-[var(--text-on-dark-muted)]">
          <span className="font-semibold">{LEGAL_ENTITY.name}</span>
          <span>Đơn vị vận hành website dodong.store dưới thương hiệu {SITE_NAME}.</span>
          <span>Mã số hộ kinh doanh: {LEGAL_ENTITY.taxCode}</span>
          <span>Mã số đăng ký hộ kinh doanh: {LEGAL_ENTITY.registrationNumber}</span>
          <span>Địa chỉ đăng ký: {LEGAL_ENTITY.registeredAddress}</span>
        </Container>
      </div>
    </footer>
  )
}
