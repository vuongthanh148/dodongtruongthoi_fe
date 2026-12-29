'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ChevronLeft, LogOut, Menu, X } from 'lucide-react'
import { adminGet } from '@/lib/admin-api'
import { clearAdminToken } from '@/lib/admin-auth'
import { ADMIN_COPY } from '@/lib/content-data'
import { BOT_COPY } from '@/lib/admin-bot'
import { SEO_COPY } from '@/lib/admin-seo'
import { TIKTOK_LEADS_COPY } from '@/lib/tiktok-leads'
import { TIKTOK_SYNC_COPY } from '@/lib/tiktok-sync'
import { DrumMark } from '@/components/icons/DrumMark'

interface NavItem {
  href: string
  label: string
  countKey?: 'orders' | 'contactMessages' | 'tiktokLeads' | 'reviews'
}

// null group = ungrouped items shown at the top (just the dashboard).
const navGroups: { label: string | null; items: NavItem[] }[] = [
  { label: null, items: [{ href: '/admin', label: ADMIN_COPY.nav.dashboard }] },
  {
    label: ADMIN_COPY.navGroups.sales,
    items: [
      { href: '/admin/orders', label: ADMIN_COPY.nav.orders, countKey: 'orders' },
      { href: '/admin/contact-messages', label: ADMIN_COPY.nav.contactMessages, countKey: 'contactMessages' },
      { href: '/admin/bot', label: BOT_COPY.nav },
      { href: '/admin/tiktok-leads', label: TIKTOK_LEADS_COPY.nav, countKey: 'tiktokLeads' },
      { href: '/admin/tiktok-sync', label: TIKTOK_SYNC_COPY.nav },
      { href: '/admin/reviews', label: ADMIN_COPY.nav.reviews, countKey: 'reviews' },
    ],
  },
  {
    label: ADMIN_COPY.navGroups.catalog,
    items: [
      { href: '/admin/products', label: ADMIN_COPY.nav.products },
      { href: '/admin/categories', label: ADMIN_COPY.nav.categories },
      { href: '/admin/images', label: ADMIN_COPY.nav.images },
    ],
  },
  {
    label: ADMIN_COPY.navGroups.marketing,
    items: [
      { href: '/admin/seo', label: SEO_COPY.nav },
      { href: '/admin/home', label: ADMIN_COPY.nav.home },
      { href: '/admin/themes', label: 'Giao diện theo mùa' },
      { href: '/admin/customer-photos', label: ADMIN_COPY.nav.customerPhotos },
      { href: '/admin/banners', label: ADMIN_COPY.nav.banners },
      { href: '/admin/campaigns', label: ADMIN_COPY.nav.campaigns },
    ],
  },
  {
    label: ADMIN_COPY.navGroups.system,
    items: [
      { href: '/admin/contacts', label: ADMIN_COPY.nav.contacts },
      { href: '/admin/audit-log', label: ADMIN_COPY.nav.auditLog },
      { href: '/admin/settings', label: ADMIN_COPY.nav.settings },
    ],
  },
]

interface AdminFrameProps {
  title: string
  subtitle?: string
  children: React.ReactNode
  /** Optional actions to display in the header, right-aligned */
  actions?: React.ReactNode
  /** Kept for existing callers. The shell now collapses to a top bar below lg at every page. */
  mobileHideSidebar?: boolean
  /** Link back to the list, above the title on desktop and in the top bar on small screens. */
  back?: { label: string; href: string }
}

type NavCounts = Partial<Record<'orders' | 'contactMessages' | 'tiktokLeads' | 'reviews', number>>

function useNavCounts(): NavCounts {
  const [counts, setCounts] = useState<NavCounts>({})

  useEffect(() => {
    let active = true
    const countOf = (path: string) =>
      adminGet<unknown[]>(path).then((rows) => (Array.isArray(rows) ? rows.length : undefined))

    Promise.all([
      countOf('/orders?status=pending_confirm'),
      countOf('/contact-messages?handled=false'),
      countOf('/tiktok-leads?status=new'),
      countOf('/reviews?approved=false'),
    ]).then(([orders, contactMessages, tiktokLeads, reviews]) => {
      if (!active) return
      setCounts({ orders, contactMessages, tiktokLeads, reviews })
    })

    return () => {
      active = false
    }
  }, [])

  return counts
}

export function AdminFrame({ title, subtitle, children, actions, back }: AdminFrameProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const counts = useNavCounts()

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  function logout() {
    clearAdminToken()
    router.push('/admin/login')
  }

  const nav = (
    <AdminNav
      pathname={pathname}
      counts={counts}
      onNavigate={() => setMenuOpen(false)}
      onLogout={logout}
    />
  )

  return (
    <div className="adm min-h-screen lg:grid lg:grid-cols-[232px_minmax(0,1fr)]" style={{ background: 'var(--admin-bg)' }}>
      <aside
        className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:overflow-y-auto"
        style={{ background: 'var(--admin-sidebar-bg)', color: 'var(--admin-sidebar-ink)' }}
      >
        {nav}
      </aside>

      <div className="flex min-w-0 flex-col">
        <header
          className="sticky top-0 z-20 flex h-14 items-center gap-2 px-2 lg:hidden"
          style={{ background: 'var(--admin-surface)', borderBottom: '1px solid var(--admin-border)' }}
        >
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={ADMIN_COPY.menuOpen}
            aria-expanded={menuOpen}
            aria-controls="admin-mobile-nav"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-md"
            style={{ color: 'var(--admin-ink)' }}
          >
            <Menu size={22} aria-hidden />
          </button>
          {back ? (
            <Link href={back.href} aria-label={back.label} className="grid h-11 w-11 shrink-0 place-items-center" style={{ color: 'var(--admin-ink)' }}>
              <ChevronLeft size={22} aria-hidden />
            </Link>
          ) : null}
          <h1
            className="min-w-0 flex-1 truncate text-[18px] font-semibold"
            style={{ color: 'var(--admin-ink)' }}
          >
            {title}
          </h1>
        </header>

        <main className="min-w-0 flex-1 px-4 py-5 md:px-6 lg:py-6 xl:px-8">
          <div className="mb-5 flex items-start justify-between gap-4 lg:mb-6">
            <div className="min-w-0 flex-1">
              {back ? (
                <Link href={back.href} className="hidden min-h-11 items-center gap-1 text-[14px] no-underline lg:inline-flex" style={{ color: 'var(--admin-muted)' }}>
                  <ChevronLeft size={14} aria-hidden /> {back.label}
                </Link>
              ) : null}
              <h1
                className="hidden text-[26px] leading-[1.1] font-semibold lg:block"
                style={{ color: 'var(--admin-ink)' }}
              >
                {title}
              </h1>
              {subtitle ? (
                <p className="mt-1 text-[14px] leading-normal" style={{ color: 'var(--admin-muted)' }}>
                  {subtitle}
                </p>
              ) : null}
            </div>
            {actions ? <div className="shrink-0">{actions}</div> : null}
          </div>
          {children}
        </main>
      </div>

      {menuOpen ? (
        <>
          <button
            type="button"
            aria-label={ADMIN_COPY.menuClose}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-40 bg-admin-ink/50 lg:hidden"
          />
          <aside
            id="admin-mobile-nav"
            className="fixed inset-y-0 left-0 z-50 flex w-[260px] max-w-[85vw] flex-col overflow-y-auto lg:hidden"
            style={{ background: 'var(--admin-sidebar-bg)', color: 'var(--admin-sidebar-ink)' }}
          >
            <div className="flex justify-end p-2">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={ADMIN_COPY.menuClose}
                className="grid h-11 w-11 place-items-center rounded-md"
                style={{ color: 'var(--admin-sidebar-ink)' }}
              >
                <X size={20} aria-hidden />
              </button>
            </div>
            {nav}
          </aside>
        </>
      ) : null}
    </div>
  )
}

function AdminNav({
  pathname,
  counts,
  onNavigate,
  onLogout,
}: {
  pathname: string
  counts: NavCounts
  onNavigate: () => void
  onLogout: () => void
}) {
  return (
    <nav aria-label="Quản trị" className="flex flex-1 flex-col gap-0.5 px-3 pb-4 pt-1 lg:pt-4">
      <div className="flex items-center gap-2.5 px-2 pb-5">
        <DrumMark size={30} color="var(--gold)" />
        <div className="min-w-0">
          <div className="text-[16px] font-semibold text-white">{ADMIN_COPY.brandName}</div>
          <div className="text-[12px] opacity-70">{ADMIN_COPY.brandSub}</div>
        </div>
      </div>

      {navGroups.map((group, gi) => (
        <div key={group.label ?? gi} className="flex flex-col gap-0.5" style={{ marginTop: group.label ? 14 : 0 }}>
          {group.label ? (
            <div
              className="px-2.5 pb-1 text-[12px] font-semibold uppercase tracking-[0.08em] opacity-70"
            >
              {group.label}
            </div>
          ) : null}
          {group.items.map((item) => {
            // Dashboard matches only /admin; other items also match their sub-routes.
            const active =
              item.href === '/admin'
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`)
            const count = item.countKey ? counts[item.countKey] : undefined
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className="flex h-11 items-center justify-between gap-2 rounded-md px-2.5 text-[14px] no-underline transition-colors hover:bg-admin-sidebar-line/40"
                style={{
                  color: active ? '#fff' : 'var(--admin-sidebar-ink)',
                  background: active ? 'var(--admin-primary)' : undefined,
                  fontWeight: active ? 600 : 400,
                }}
              >
                {item.label}
                {count ? (
                  <span
                    className="grid min-w-[20px] place-items-center rounded-full px-1.5 text-[12px] font-semibold"
                    style={{
                      height: 20,
                      background: active ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.1)',
                    }}
                  >
                    {count}
                  </span>
                ) : null}
              </Link>
            )
          })}
        </div>
      ))}

      <button
        type="button"
        onClick={onLogout}
        className="mt-auto flex h-11 items-center gap-2 rounded-md px-2.5 text-left text-[14px]"
        style={{
          border: '1px solid var(--admin-sidebar-line)',
          color: 'var(--admin-sidebar-ink)',
          background: 'transparent',
          cursor: 'pointer',
        }}
      >
        <LogOut size={16} aria-hidden />
        {ADMIN_COPY.logout}
      </button>
    </nav>
  )
}
