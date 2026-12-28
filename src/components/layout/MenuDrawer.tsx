'use client'

import {
  DrumMark,
  IconChevron,
  IconClose,
  IconFacebook,
  IconHeart,
  IconMessenger,
  IconTiktok,
  IconZalo,
} from '@/components/icons'
import { HOTLINE, SHOP_ADDRESS, SITE_NAME, SOCIAL_LINKS } from '@/lib/constants'
import { useCart, useSaved } from '@/lib/use-stored'
import { fetchCategories } from '@/lib/storefront-api'
import type { Category } from '@/lib/types'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { formatPhone } from '@/lib/format'

interface MenuDrawerProps {
  open: boolean
  onClose: () => void
}

const BG_TONE_COLORS: Record<string, string> = {
  gold: '#c9a961',
  red: '#8b1e1e',
  bronze: '#6b4423',
  dark: '#2a1d13',
}

const infoLinks = [
  { id: 'craft', href: '/craft-village', label: 'Câu chuyện làng nghề' },
  { id: 'guide', href: '/how-to-buy', label: 'Hướng dẫn mua hàng' },
  { id: 'faq', href: '/faq', label: 'Câu hỏi thường gặp' },
  { id: 'blog', href: '/guides', label: 'Cẩm nang' },
  { id: 'contact', href: '/contact', label: 'Liên hệ' },
  { id: 'policy', href: '/policies', label: 'Chính sách' },
]

const prefersReduced =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function MenuDrawer({ open, onClose }: MenuDrawerProps) {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])

  const navigate = (href: string) => {
    onClose()
    setTimeout(() => router.push(href), prefersReduced ? 0 : 290)
  }

  const saved = useSaved()
  const cart = useCart()
  const savedCount = open ? saved.length : 0
  const cartCount = open ? cart.reduce((s, i) => s + i.quantity, 0) : 0

  useEffect(() => {
    if (open) {
      fetchCategories().then(setCategories)
    }
  }, [open])

  // Opening moves the focus into the menu; closing (or Escape) gives it back to the button that opened it.
  const root = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const opener = document.activeElement as HTMLElement | null
    closeButton.current?.focus({ preventScroll: true })
    return () => opener?.focus({ preventScroll: true })
  }, [open])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') return onClose()
    if (e.key !== 'Tab') return
    const items = root.current?.querySelectorAll<HTMLElement>('a[href], button:not([tabindex="-1"])')
    if (!items?.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
      e.preventDefault()
      ;(e.shiftKey ? last : first).focus()
    }
  }

  const quickActions = [
    { id: 'home', href: '/', label: 'Trang chủ', Icon: IconHomeInline, badge: 0 },
    { id: 'saved', href: '/saved', label: 'Đã lưu', Icon: IconHeart, badge: savedCount },
    { id: 'cart', href: '/cart', label: 'Giỏ hàng', Icon: IconCartInline, badge: cartCount },
    { id: 'orders', href: '/orders', label: 'Đơn hàng', Icon: IconBoxInline, badge: 0 },
  ]

  return (
    <div
      ref={root}
      inert={!open}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      onKeyDown={handleKeyDown}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        display: 'flex',
        pointerEvents: open ? 'all' : 'none',
      }}
    >
      <aside
        style={{
          width: '86%',
          background: 'var(--bg-page)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '8px 0 48px rgba(0,0,0,0.28)',
          height: '100%',
          transform: open ? 'translateX(0)' : 'translateX(-100%)',
          opacity: open ? 1 : 0,
          transition: prefersReduced ? 'none' : 'transform 280ms ease-out, opacity 280ms ease-out',
          overflow: 'hidden',
        }}
      >
        {/* Header — dark ink background */}
        <div
          className="on-dark"
          style={{
            background: 'var(--bg-dark)',
            paddingTop: 'max(20px, env(safe-area-inset-top, 20px))',
            paddingBottom: 22,
            paddingLeft: 20,
            paddingRight: 20,
            position: 'relative',
            flexShrink: 0,
          }}
        >
          <button
            ref={closeButton}
            type="button"
            aria-label="Đóng menu"
            onClick={onClose}
            style={{
              position: 'absolute',
              top: 'max(18px, calc(env(safe-area-inset-top, 20px) - 2px))',
              right: 16,
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.15)',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <IconClose size={18} color="white" />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <DrumMark size={40} color="var(--gold)" />
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: 14,
                  fontWeight: 600,
                  color: 'var(--text-on-dark)',
                  lineHeight: 1.1,
                }}
              >
                {SITE_NAME}
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-accent-italic)',
                  fontStyle: 'italic',
                  fontSize: 12,
                  color: 'var(--gold)',
                  marginTop: 3,
                }}
              >
                tinh hoa làng nghề Việt
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable content */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {/* Quick actions 2-col grid */}
          <div
            style={{
              padding: '16px 16px 0',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 8,
            }}
          >
            {quickActions.map(({ id, href, label, Icon, badge }) => (
              <button
                key={id}
                type="button"
                onClick={() => navigate(href)}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  cursor: 'pointer',
                  textAlign: 'left',
                  position: 'relative',
                }}
              >
                <Icon size={18} color="var(--bg-dark)" />
                <div
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontWeight: 600,
                    fontSize: 12,
                    color: 'var(--bg-dark)',
                    lineHeight: 1.2,
                  }}
                >
                  {label}
                </div>
                {badge > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 10,
                      right: 10,
                      minWidth: 16,
                      height: 16,
                      background: 'var(--accent)',
                      color: 'white',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0 4px',
                    }}
                  >
                    {badge}
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: 'var(--border)', margin: '20px 16px 0' }} />

          {/* Categories */}
          <div style={{ padding: '16px 0 0' }}>
            <div
              style={{
                padding: '0 16px 10px',
                fontFamily: 'var(--font-body)',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--bronze)',
              }}
            >
              Danh mục
            </div>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(`/categories/${cat.id}`)}
                style={{
                  width: '100%',
                  padding: '13px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '1px solid var(--border-soft)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 5,
                      flexShrink: 0,
                      background: BG_TONE_COLORS['bronze'],
                      boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.2)',
                    }}
                  />
                  <div>
                    <div
                      style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: 14,
                        fontWeight: 500,
                        color: 'var(--bg-dark)',
                        lineHeight: 1.2,
                      }}
                    >
                      {cat.name}
                    </div>
                    {(cat.productCount ?? 0) > 0 && (
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {cat.productCount} sản phẩm
                      </div>
                    )}
                  </div>
                </div>
                <IconChevron size={14} color="var(--text-muted)" />
              </button>
            ))}
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: 'var(--border)', margin: '16px 16px 0' }} />

          {/* Info links */}
          <div style={{ padding: '16px 0 0' }}>
            <div
              style={{
                padding: '0 16px 10px',
                fontFamily: 'var(--font-body)',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--bronze)',
              }}
            >
              Tìm hiểu thêm
            </div>
            {infoLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.href)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  boxSizing: 'border-box',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: 13.5,
                    color: 'var(--text-secondary)',
                  }}
                >
                  {item.label}
                </span>
                <IconChevron size={13} color="var(--text-muted)" />
              </button>
            ))}
          </div>

          {/* Contact block */}
          <div
            style={{
              margin: '16px 16px 24px',
              padding: 16,
              background: 'var(--bg-dark)',
              borderRadius: 12,
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--gold)',
                marginBottom: 12,
              }}
            >
              Liên hệ trực tiếp
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 8,
                marginBottom: 14,
              }}
            >
              {(
                [
                  ['Zalo', SOCIAL_LINKS.zalo, IconZalo],
                  ['Messenger', SOCIAL_LINKS.messenger, IconMessenger],
                  ['Facebook', SOCIAL_LINKS.facebook, IconFacebook],
                  ['TikTok', SOCIAL_LINKS.tiktok, IconTiktok],
                ] as const
              ).map(([label, href, Ic]) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  style={{
                    aspectRatio: '1/1',
                    background: 'rgba(255,255,255,0.08)',
                    borderRadius: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: 44,
                  }}
                >
                  <Ic size={22} />
                </a>
              ))}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 18,
                fontWeight: 700,
                color: 'var(--gold)',
              }}
            >
              Hotline {formatPhone(HOTLINE)}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-on-dark-muted)', marginTop: 3 }}>
              {SHOP_ADDRESS}
            </div>
          </div>
        </div>
      </aside>

      {/* Backdrop: for touch and mouse; keyboard and screen readers have the close button and Escape. */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClose}
        style={{
          flex: 1,
          border: 'none',
          background: 'rgba(0,0,0,0.45)',
          opacity: open ? 1 : 0,
          transition: prefersReduced ? 'none' : 'opacity 280ms ease-out',
          cursor: 'default',
        }}
      />
    </div>
  )
}

// Inline icon components not yet in the icon index
function IconHomeInline({ size = 18, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M9 22V12h6v10" />
    </svg>
  )
}

function IconCartInline({ size = 18, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  )
}

function IconBoxInline({ size = 18, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <path d="m3.27 6.96 8.73 5.05 8.73-5.05M12 22.08V12" />
    </svg>
  )
}
