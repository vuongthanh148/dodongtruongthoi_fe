'use client'

import { Container } from '@/components/layout/Container'
import { DeskBanner } from '@/components/sections/DeskBanner'
import { PhoneBanner } from '@/components/sections/PhoneBanner'
import { Orn } from '@/components/theme/seasonal/Orn'
import { useSeasonal } from '@/components/theme/seasonal/useSeasonal'
import { HOTLINE_TEL } from '@/lib/constants'
import { INSTALL_TILE_BODY, INSTALL_TILE_TITLE } from '@/lib/delivery'
import type { Banner } from '@/lib/storefront-api'

function SideTile({ title, body, cta, href, decor }: { title: string; body: string; cta: string; href: string; decor?: string }) {
  return (
    <a href={href} className={`flex min-h-[80px] flex-col justify-center gap-1 rounded-[var(--r-md)] border border-[var(--border-gold)] bg-[var(--bg-card)] px-3 py-2.5 lg:gap-2 lg:px-5 ${decor ? 'relative overflow-hidden md:pr-[84px] lg:pr-[128px]' : ''}`}>
      {/* seasonal gift art, bottom-right; none on phones (the tile is too narrow) */}
      {decor && <Orn src={decor} w={104} h={104} right={10} bottom={10} className="max-md:hidden max-lg:!h-16 max-lg:!w-16 max-lg:!bottom-2 max-lg:!right-2" style={{ objectPosition: 'right bottom' }} />}
      <span className="font-heading text-[15px] font-semibold leading-tight text-[var(--accent)] lg:text-[22px]">{title}</span>
      <span className="hidden text-[13px] leading-snug text-[var(--text-secondary)] lg:block">{body}</span>
      <span className="text-[14px] font-semibold text-[var(--accent)] underline">{cta} →</span>
    </a>
  )
}

export function HomeSideTiles({ className = '' }: { className?: string }) {
  const art = useSeasonal()
  return (
    <div className={className}>
      <SideTile decor={art?.sideDecor} title="Chọn kích thước tranh" body="Theo chiều ngang tường." cta="Xem gợi ý" href="#size-picker" />
      <SideTile title={INSTALL_TILE_TITLE} body={INSTALL_TILE_BODY} cta="Liên hệ" href={HOTLINE_TEL} />
    </div>
  )
}

// Phones: card D. From 768px: card G, lower on tablets; the two side tiles join it from 1024px.
// The CMS banner fills the main slot. With no banner there is no hero (no fallback).
export function HomeHero({ banners }: { banners: Banner[] }) {
  if (banners.length === 0) return null
  return (
    <Container className="mt-1.5 md:mt-3">
      <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-[minmax(0,1fr)_344px] lg:gap-4">
        <div className="min-w-0">
          <h1 className="sr-only">Tranh đồng Đại Bái · Đồ Đồng Trường Thơi</h1>
          <PhoneBanner banners={banners} className="md:hidden" />
          <DeskBanner banners={banners} className="max-md:hidden" />
        </div>
        <HomeSideTiles className="hidden lg:grid lg:grid-cols-1 lg:grid-rows-2 lg:gap-4" />
      </div>
    </Container>
  )
}
