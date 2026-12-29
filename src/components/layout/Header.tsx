'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { IconCart, IconChevron, IconHeart, IconPhone } from '@/components/icons'
import { Container } from '@/components/layout/Container'
import { Logo } from '@/components/layout/Logo'
import { MegaMenu } from '@/components/layout/MegaMenu'
import { HeaderSearch } from '@/components/layout/HeaderSearch'
import { InfoBar } from '@/components/layout/InfoBar'
import { HOTLINE, HOTLINE_TEL } from '@/lib/constants'
import { formatPhone } from '@/lib/format'
import { DESK_NAV_LINKS } from '@/lib/desktop-nav'
import { Roll } from '@/components/ui/Roll'
import { useCart, useChangeKey, useMounted, useSaved } from '@/lib/use-stored'

function IconBtnLink({
  href,
  Icon,
  count,
  label,
  bump = 0,
  ready = true,
  roll = false,
}: {
  href: string
  Icon: typeof IconHeart
  count?: number
  label: string
  /** Changes when the count changes after load: its parity restarts the badge bump (the badge is not remounted, so a rolling number keeps its old digit). */
  bump?: number
  /** True once the stored count was read (not during hydration): the first number then does not roll. */
  ready?: boolean
  /** Roll the digits when the count changes (cart badge). */
  roll?: boolean
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      data-cart-target={href === '/cart' ? '' : undefined}
      className="press relative grid h-11 w-11 place-items-center text-[var(--text-primary)]"
    >
      <Icon size={22} />
      {typeof count === 'number' && count > 0 && (
        <span
          data-bump={bump > 0 ? (bump % 2 ? 'odd' : 'even') : undefined}
          suppressHydrationWarning
          className="absolute top-[3px] right-[1px] grid h-4 min-w-4 place-items-center rounded-full bg-[var(--accent)] px-1 text-[12px] font-bold leading-none text-white"
        >
          {roll ? <Roll value={count} ready={ready} /> : count}
        </span>
      )}
    </Link>
  )
}

export function DeskHeader() {
  const pathname = usePathname()
  const [megaOpen, setMegaOpen] = useState(false)
  const savedCount = useSaved().length
  const cartCount = useCart().reduce((s, i) => s + i.quantity, 0)
  const mounted = useMounted()
  const cartBump = useChangeKey(cartCount, mounted)
  const savedBump = useChangeKey(savedCount, mounted)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const headerRef = useRef<HTMLElement>(null)

  const openMega = () => {
    clearTimeout(closeTimer.current)
    setMegaOpen(true)
  }
  const scheduleClose = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setMegaOpen(false), 180)
  }
  const closeMegaNow = (refocus: boolean) => {
    clearTimeout(closeTimer.current)
    setMegaOpen(false)
    if (refocus) triggerRef.current?.focus()
  }

  useEffect(() => {
    if (!megaOpen) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') closeMegaNow(true)
    }
    function onPointerDown(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        closeMegaNow(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [megaOpen])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  const isProductsActive = pathname?.startsWith('/products') || pathname?.startsWith('/categories')

  return (
    <>
      <div className="hidden lg:block">
        <InfoBar />
      </div>
      <header ref={headerRef} className="dd-deskhead sticky top-0 z-40 hidden border-b border-[var(--border)] bg-[var(--bg-page)] lg:block">
        <Container className="flex h-[60px] items-center gap-6">
          <Logo size="lg" tagline="none" />
          <HeaderSearch id="desk-search" className="flex-1" />
          <a href={HOTLINE_TEL} className="flex min-h-11 items-center gap-2 whitespace-nowrap">
            <IconPhone size={22} color="var(--accent)" />
            <span>
              <span className="block text-[13px] leading-[18px] text-[var(--text-secondary)]">Hotline</span>
              <span className="price-num block text-[18px] leading-tight">{formatPhone(HOTLINE)}</span>
            </span>
          </a>
          <div className="flex">
            <IconBtnLink href="/saved" Icon={IconHeart} count={savedCount} label="Sản phẩm đã lưu" bump={savedBump} />
            <IconBtnLink href="/cart" Icon={IconCart} count={cartCount} label="Giỏ hàng" bump={cartBump} ready={mounted} roll />
          </div>
        </Container>

        <div className="border-t border-[var(--border)]">
          <Container>
            <nav className="flex h-11 items-stretch gap-8">
              {DESK_NAV_LINKS.map((link) => {
                const active = link.hasDropdown ? isProductsActive || megaOpen : pathname === link.href || !!pathname?.startsWith(`${link.href}/`)
                const cls = `desk-nav-link flex items-center gap-1 whitespace-nowrap text-[14px] font-semibold ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'
                }`
                if (link.hasDropdown) {
                  return (
                    <span key={link.id} className="flex items-stretch" onMouseEnter={openMega} onMouseLeave={scheduleClose}>
                      <Link href={link.href} className={cls} onClick={() => closeMegaNow(false)}>
                        {link.name}
                      </Link>
                      <button
                        ref={triggerRef}
                        type="button"
                        aria-label="Xem nhóm sản phẩm"
                        aria-expanded={megaOpen}
                        aria-controls="desk-mega-menu"
                        onClick={() => (megaOpen ? closeMegaNow(false) : openMega())}
                        className="grid w-11 cursor-pointer place-items-center"
                      >
                        <IconChevron dir={megaOpen ? 'up' : 'down'} size={13} />
                      </button>
                    </span>
                  )
                }
                return (
                  <Link key={link.id} href={link.href} aria-current={active ? 'page' : undefined} className={cls}>
                    {link.name}
                  </Link>
                )
              })}
            </nav>
          </Container>
        </div>

      <MegaMenu
        id="desk-mega-menu"
        open={megaOpen}
        onMouseEnter={openMega}
        onMouseLeave={scheduleClose}
      />
    </header>
    </>
  )
}

export { DeskHeader as Header }
