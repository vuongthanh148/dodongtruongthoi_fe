'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { IconCart, IconHeart, IconMenu, IconPhone } from '@/components/icons'
import { HeaderSearch } from '@/components/layout/HeaderSearch'
import { InfoBar } from '@/components/layout/InfoBar'
import { Logo } from '@/components/layout/Logo'
import { MenuDrawer } from '@/components/layout/MenuDrawer'
import { HOTLINE, HOTLINE_TEL } from '@/lib/constants'
import { DESK_NAV_LINKS } from '@/lib/desktop-nav'
import { formatPhone } from '@/lib/format'
import { getCartItems, getSavedProducts } from '@/lib/storage'

interface TopBarProps {
  /** Not rendered: the header shows the logo on every page. Kept so call sites compile. */
  title?: string
  savedCount?: number
  /** Not rendered: breadcrumbs carry "back" and the menu button stays on every page. */
  onBack?: () => void
  onMenu?: () => void
  onOpenSaved?: () => void
}

const ICON_BTN = 'grid h-11 w-11 shrink-0 place-items-center'

function CountBadge({ count }: { count: number }) {
  return (
    <span
      suppressHydrationWarning
      className="absolute top-[3px] right-[1px] grid h-4 min-w-4 place-items-center rounded-full bg-[var(--accent)] px-1 text-[12px] leading-none font-bold text-white"
    >
      {count}
    </span>
  )
}

// Mobile and tablet header (below lg). Desktop uses DeskHeader.
export function TopBar({ savedCount, onMenu, onOpenSaved }: TopBarProps) {
  const pathname = usePathname()
  const [ownMenuOpen, setOwnMenuOpen] = useState(false)
  const [storedSavedCount, setStoredSavedCount] = useState(0)
  const [cartCount, setCartCount] = useState(0)
  const displayedSavedCount = typeof savedCount === 'number' ? savedCount : storedSavedCount

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStoredSavedCount(getSavedProducts().length)
    setCartCount(getCartItems().reduce((s, i) => s + i.quantity, 0))
  }, [pathname])

  return (
    // display:contents lets the sticky header stick against the page container.
    <div className="contents lg:hidden">
      <InfoBar />
      <header className="dd-tophead sticky top-0 z-50 bg-[var(--bg-page)] ">
        <div className="flex h-[52px] items-center gap-1 px-4 md:h-[60px] md:gap-6 md:px-6">
          <button
            type="button"
            onClick={onMenu ?? (() => setOwnMenuOpen(true))}
            aria-label="Menu"
            className={`${ICON_BTN} md:hidden`}
          >
            <IconMenu size={22} />
          </button>
          <div className="flex min-w-0 flex-1 justify-center md:flex-none md:justify-start">
            <Logo size="sm" tagline="none" />
          </div>
          <HeaderSearch id="tablet-search" className="hidden flex-1 md:block" />
          <div className="flex items-center">
            <a href={HOTLINE_TEL} aria-label={`Hotline ${formatPhone(HOTLINE)}`} className={`${ICON_BTN} text-[var(--accent)] md:hidden`}>
              <IconPhone size={22} />
            </a>
            <Link
              href="/saved"
              aria-label="Sản phẩm đã lưu"
              onClick={(e) => {
                if (onOpenSaved) {
                  e.preventDefault()
                  onOpenSaved()
                }
              }}
              className={`${ICON_BTN} relative hidden md:grid`}
            >
              <IconHeart size={22} />
              {displayedSavedCount > 0 && <CountBadge count={displayedSavedCount} />}
            </Link>
            <Link href="/cart" aria-label="Giỏ hàng" className={`${ICON_BTN} relative`}>
              <IconCart size={22} />
              {cartCount > 0 && <CountBadge count={cartCount} />}
            </Link>
          </div>
        </div>
        <div className="dd-searchrow flex h-14 items-center px-4 md:hidden">
          <HeaderSearch id="mobile-search" className="flex-1" placeholder="Tìm tranh: Mã Đáo…" />
        </div>
        <nav className="dd-navrow hidden h-11 items-stretch gap-6 border-y border-[var(--border)] px-6 md:flex">
          {DESK_NAV_LINKS.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              aria-current={pathname === link.href ? 'page' : undefined}
              className={`flex min-h-11 items-center whitespace-nowrap text-[14px] font-semibold ${
                pathname === link.href ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>
      </header>
      {!onMenu && <MenuDrawer open={ownMenuOpen} onClose={() => setOwnMenuOpen(false)} />}
    </div>
  )
}
