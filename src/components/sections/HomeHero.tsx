'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { IconChevron } from '@/components/icons'
import { Container } from '@/components/layout/Container'
import { HeroOrnaments } from '@/components/theme/seasonal/HeroOrnaments'
import { Orn } from '@/components/theme/seasonal/Orn'
import { useSeasonal } from '@/components/theme/seasonal/useSeasonal'
import { Carousel } from '@/components/ui/Carousel'
import { HOTLINE_TEL, SOCIAL_LINKS } from '@/lib/constants'
import { SHOW_ENGRAVE } from '@/lib/features'
import { INSTALL_TILE_BODY, INSTALL_TILE_TITLE } from '@/lib/delivery'
import { imgUrl } from '@/lib/image'
import type { Banner } from '@/lib/storefront-api'

const HEIGHT = 'h-[216px] md:h-[260px] lg:h-[320px]'

// A line never starts with the dash of "A - B": the dash stays with the word before it.
const keepDash = (title: string) => title.replace(/ ([-–—]) /g, '\u00a0$1 ')

function goldButton() {
  return 'dd-btn border-[var(--gold)] bg-[var(--gold)] text-[var(--primitive-ink-900)]'
}

// Banner photo. Landscape photos fill the banner. Portrait shop photos (product in the lower part,
// caption and sky above) would crop to the wrong middle band, so they sit on the right, fade in from the
// left under the copy, and show their lower part: the product stays visible beside the headline.
// In the seasonal themes the photo sits in a framed box instead (.dd-hs-img): landscape = cover, portrait = the
// painting's band (below the burned-in caption), no fade.
function BannerPhoto({ url, framed }: { url: string; framed?: boolean }) {
  const [portrait, setPortrait] = useState(false)
  useEffect(() => {
    let alive = true
    const img = new window.Image()
    img.onload = () => {
      if (alive) setPortrait(img.naturalHeight > img.naturalWidth * 1.1)
    }
    img.src = url
    return () => {
      alive = false
    }
  }, [url])
  return (
    <div
      aria-hidden="true"
      className={framed ? (portrait ? 'dd-hs-img dd-hs-img-portrait' : 'dd-hs-img') : portrait ? 'banner-photo banner-photo-portrait' : 'banner-photo'}
      style={{ backgroundImage: `url(${url})` }}
    />
  )
}

function BannerSlides({ banners }: { banners: Banner[] }) {
  const art = useSeasonal()
  const [index, setIndex] = useState(0)
  const go = (i: number) => setIndex(((i % banners.length) + banners.length) % banners.length)
  const arrow = 'absolute top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/45'
  const sArrow = 'grid h-11 w-11 place-items-center'

  return (
    <div
      className={`on-dark relative overflow-hidden rounded-[var(--r-lg)] bg-[var(--bg-dark-warm)] ${HEIGHT} ${art ? 'dd-hero-season' : ''}`}
      style={
        art
          ? ({
              '--hero-d': `url(${art.hero.desktop})`,
              '--hero-m': `url(${art.hero.mobile})`,
              '--hr-lg': `${art.heroReserve.lg}px`,
              '--hr-md': `${art.heroReserve.md}px`,
              ...(art.heroLights ? { '--ht-lg': `${art.heroLights.lg.top + art.heroLights.lg.height + 2}px`, '--ht-md': `${art.heroLights.md.top + art.heroLights.md.height + 2}px` } : null),
            } as React.CSSProperties)
          : undefined
      }
    >
      <Carousel
        items={banners}
        currentIndex={index}
        onIndexChange={setIndex}
        navColor="light"
        showNav={false}
        showDots={false}
        containerStyle={{ position: 'relative', height: '100%' }}
        scrollContainerStyle={{ height: '100%', touchAction: 'pan-y' }}
        renderItem={(banner) => {
          const href = banner.linkUrl?.trim()
          const link = href && href !== 'null' && href !== 'undefined' ? href : null
          if (art) {
            return (
              <div className="dd-hs relative h-full w-full overflow-hidden text-[var(--text-on-dark)]">
                {banner.imageUrl ? (
                  <div className="dd-hs-frame" aria-hidden="true">
                    <BannerPhoto url={imgUrl(banner.imageUrl, { w: 1400 })} framed />
                  </div>
                ) : null}
                <div className="dd-hs-copy">
                  {banner.title && <div className="dd-hs-title font-heading font-semibold">{keepDash(banner.title)}</div>}
                  {banner.subtitle && <p className="dd-hs-sub m-0 line-clamp-3 text-[14px] leading-normal">{banner.subtitle}</p>}
                  {link && (
                    <Link href={link} className={`${goldButton()} dd-hs-cta`}>
                      Xem ngay
                    </Link>
                  )}
                </div>
              </div>
            )
          }
          return (
            <div
              className="relative h-full w-full overflow-hidden text-[var(--text-on-dark)]"
            >
              {banner.imageUrl ? <BannerPhoto url={imgUrl(banner.imageUrl, { w: 1400 })} /> : null}
              <div className="absolute inset-0 bg-gradient-to-r from-[rgba(20,14,9,0.86)] via-[rgba(20,14,9,0.45)] to-transparent" />
              <div className="relative flex h-full max-w-[420px] flex-col items-start justify-center gap-2 px-4 md:gap-3 md:px-7">
                {banner.title && (
                  <div className="font-heading text-[17px] font-semibold leading-tight md:text-[28px] lg:text-[34px]">{banner.title}</div>
                )}
                {banner.subtitle && <p className="m-0 line-clamp-3 text-[13px] leading-normal md:text-[14px]">{banner.subtitle}</p>}
                {link && (
                  <Link href={link} className={goldButton()}>
                    Xem ngay
                  </Link>
                )}
              </div>
            </div>
          )
        }}
      />
      <HeroOrnaments />
      {banners.length > 1 &&
        (art ? (
          <div className="dd-hs-arrows">
            <button type="button" onClick={() => go(index - 1)} aria-label="Ảnh trước" className={sArrow}>
              <span className="dd-hs-arrow-dot">
                <IconChevron dir="left" size={12} color="white" />
              </span>
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Ảnh tiếp" className={sArrow}>
              <span className="dd-hs-arrow-dot">
                <IconChevron dir="right" size={12} color="white" />
              </span>
            </button>
          </div>
        ) : (
          <>
            <button type="button" onClick={() => go(index - 1)} aria-label="Ảnh trước" className={`${arrow} right-16`} style={{ top: 'auto', bottom: -14 }}>
              <IconChevron dir="left" size={14} color="white" />
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Ảnh tiếp" className={`${arrow} right-3`} style={{ top: 'auto', bottom: -14 }}>
              <IconChevron dir="right" size={14} color="white" />
            </button>
          </>
        ))}
    </div>
  )
}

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
      {SHOW_ENGRAVE ? (
        <SideTile decor={art?.sideDecor} title="Khắc tên, khắc logo" body="Muốn ghi tên người tặng hay logo công ty thì nhắn trước khi xưởng làm." cta="Nhắn Zalo" href={SOCIAL_LINKS.zalo} />
      ) : (
        <SideTile decor={art?.sideDecor} title="Chọn kích thước tranh" body="Theo chiều ngang tường." cta="Xem gợi ý" href="#size-picker" />
      )}
      <SideTile title={INSTALL_TILE_TITLE} body={INSTALL_TILE_BODY} cta="Liên hệ" href={HOTLINE_TEL} />
    </div>
  )
}

// The CMS banner fills the main slot. With no banner there is no hero (no fallback).
export function HomeHero({ banners }: { banners: Banner[] }) {
  if (banners.length === 0) return null
  return (
    <Container className="mt-2 md:mt-3">
      <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-[minmax(0,1fr)_344px] lg:gap-4">
        <div className="min-w-0">
          <h1 className="sr-only">Tranh đồng Đại Bái · Đồ Đồng Trường Thơi</h1>
          <BannerSlides banners={banners} />
        </div>
        <HomeSideTiles className="hidden lg:grid lg:grid-cols-1 lg:grid-rows-2 lg:gap-4" />
      </div>
    </Container>
  )
}
