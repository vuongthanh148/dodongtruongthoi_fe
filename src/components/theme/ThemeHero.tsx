'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import type { ThemeId } from '@/lib/theme-config'
import { useTheme } from './ThemeProvider'

// Seasonal scene: the shop's own Cội Nguồn Quê Hương painting framed on the right, flat 2D decorations around it at the
// edges only (never over the painting or the text). `cluster` items are placed against the painting's frame, `hero` items
// against the hero's corners. A branch/pine has its root at the painting's right edge and grows toward the painting's centre.
const PAINTING = { src: '/craft-detail/coi-nguon-tong-the.jpg', w: 1600, h: 821, alt: 'Tranh đồng Cội Nguồn Quê Hương trong khung gỗ' }

type Deco = {
  src: string
  w: number
  h: number
  cls: string
  at: 'cluster' | 'hero'
  /** Larger variants swapped in by breakpoint (same placement classes). */
  sources?: { media: string; src: string }[]
}

const SHADOW = 'drop-shadow(0 5px 9px rgba(0,0,0,0.38))'

const SCENES: Partial<Record<ThemeId, Deco[]>> = {
  tet: [
    // Branch: root (thick end, right) on the painting's right edge, blossoms growing left toward the centre, above the frame.
    { at: 'cluster', src: '/themes/tet-canh-dao-ngan.webp', w: 380, h: 211, cls: 'bottom-[calc(100%-8px)] -right-1 w-[118px] md:w-[126px] lg:bottom-[calc(100%-26px)] lg:-right-3 lg:w-[250px]', sources: [{ media: '(min-width: 1024px)', src: '/themes/tet-canh-dao-dai.webp' }, { media: '(min-width: 768px)', src: '/themes/tet-canh-dao.webp' }] },
    { at: 'cluster', src: '/themes/tet-li-xi.webp', w: 560, h: 339, cls: 'bottom-[calc(100%+6px)] left-0 w-[96px] md:w-[92px] lg:bottom-0 lg:left-auto lg:-right-[108px] lg:w-[98px]' },
    { at: 'cluster', src: '/themes/tet-lan.webp', w: 520, h: 687, cls: '-bottom-1 -right-[98px] w-[80px] md:hidden xl:-left-[146px] xl:right-auto xl:bottom-0 xl:block xl:w-[108px]' },
    { at: 'cluster', src: '/themes/tet-banh-chung.webp', w: 300, h: 254, cls: '-right-[84px] bottom-[116px] w-[46px] md:-bottom-1 md:-right-[56px] md:w-[50px] lg:-right-[172px] lg:bottom-0 lg:w-[58px]' },
    { at: 'hero', src: '/themes/tet-den-long.webp', w: 110, h: 534, cls: 'right-3 top-0 w-[28px] md:w-[32px] lg:right-5 lg:w-[44px]' },
    { at: 'hero', src: '/themes/tet-cau-doi.webp', w: 200, h: 344, cls: 'left-3 top-3 w-[38px] lg:left-6 lg:top-5 lg:w-[68px]' },
  ],
  christmas: [
    // Wreath above the frame's right end, star above its left end, gifts at its foot, tree in the hero's bottom-right corner.
    { at: 'cluster', src: '/themes/noel-wreath.webp', w: 300, h: 419, cls: 'bottom-[calc(100%-5px)] right-0 w-[68px] md:w-[74px] lg:w-[96px]' },
    { at: 'cluster', src: '/themes/noel-star.webp', w: 240, h: 358, cls: 'bottom-[calc(100%+6px)] left-3 w-[38px] md:w-[40px] lg:w-[52px]' },
    { at: 'cluster', src: '/themes/noel-gift.webp', w: 260, h: 495, cls: '-bottom-1 -right-[92px] w-[44px] md:hidden xl:-left-[96px] xl:right-auto xl:bottom-0 xl:block xl:w-[66px]' },
    { at: 'hero', src: '/themes/noel-tree.webp', w: 300, h: 488, cls: 'bottom-[112px] right-3 w-[46px] md:bottom-4 md:w-[54px] lg:right-5 lg:w-[70px]' },
  ],
}

function DecoImg({ d }: { d: Deco }) {
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={d.src} alt="" aria-hidden="true" width={d.w} height={d.h} loading="lazy" decoding="async" className={`pointer-events-none absolute h-auto select-none ${d.cls}`} style={{ filter: SHADOW }} />
  )
  if (!d.sources) return img
  // <picture> keeps one element (and one set of placement classes) while swapping the artwork per breakpoint.
  return (
    <picture>
      {d.sources.map((s) => <source key={s.media} media={s.media} srcSet={s.src} />)}
      {img}
    </picture>
  )
}

// Cloudinary URLs get width/quality/format transforms so the hero ships at the size it is shown.
function resized(url: string, w: number): string {
  const marker = '/image/upload/'
  const i = url.indexOf(marker)
  if (!url.startsWith('https://res.cloudinary.com/') || i < 0) return url
  return `${url.slice(0, i + marker.length)}w_${w},q_auto,f_auto/${url.slice(i + marker.length)}`
}

export function ThemeHero() {
  const { theme, config } = useTheme()
  const banner = config.themes[theme].banner
  // A banner image that fails to load (missing CMS asset) falls back to the default theme's known-good image.
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const image = failedSrc === banner.image ? config.themes.default.banner.image : banner.image
  // Phone-framed banner (lanterns at the edges). Shown at full width on phones; desktop keeps `image`.
  const mobileImage = failedSrc === banner.image ? undefined : banner.imageMobile || undefined
  const scene = SCENES[theme]
  const isCloud = image.startsWith('https://res.cloudinary.com/')
  const srcSet = isCloud ? [640, 1024, 1600].map((w) => `${resized(image, w)} ${w}w`).join(', ') : undefined

  const copy = (
    <>
      <h1 className="text-balance font-heading text-[30px] font-semibold leading-[1.12] text-[#fff8ec] md:text-[38px] lg:text-[46px]">
        {banner.title}
      </h1>
      {banner.subtitle && (
        <p className="mt-3 max-w-[46ch] text-[16px] leading-[1.55] text-[#f1e6d2] md:text-[17px]">{banner.subtitle}</p>
      )}
      {banner.ctaLabel && banner.ctaLink && (
        <Link
          href={banner.ctaLink}
          className="mt-5 inline-flex h-12 items-center rounded-[6px] bg-[var(--accent)] px-6 font-body text-[15px] font-semibold text-[var(--on-accent)] md:mt-6"
        >
          {banner.ctaLabel}
        </Link>
      )}
    </>
  )

  return (
    <div className="mx-auto mb-4 mt-2 w-full px-4 md:px-6 lg:mb-6 lg:max-w-[1344px] lg:px-8 lg:pt-7" data-theme-hero={theme}>
      <div className={`relative isolate overflow-hidden rounded-[var(--r-lg)] ${scene ? 'md:h-[420px] lg:h-[460px] xl:h-[480px]' : 'h-[340px] md:h-[400px] lg:h-[440px] xl:h-[480px]'} ${mobileImage ? 'bg-[var(--bg-dark-warm)] md:bg-[var(--bg-dark)]' : 'bg-[var(--bg-dark)]'} lg:rounded-xl`}>
        <picture>
          {mobileImage && <source media="(max-width: 767px)" srcSet={mobileImage} />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={isCloud ? resized(image, 1024) : image}
            srcSet={srcSet}
            sizes="(min-width: 1344px) 1280px, 100vw"
            alt=""
            onError={() => setFailedSrc(banner.image)}
            fetchPriority="high"
            decoding="async"
            className={`absolute -z-20 w-full object-cover ${mobileImage ? 'inset-x-0 top-0 h-auto max-md:[mask-image:linear-gradient(to_bottom,#000_72%,transparent)] md:inset-0 md:h-full' : 'inset-0 h-full'}`}
            style={{ objectPosition: '50% 38%' }}
          />
        </picture>
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              theme === 'christmas'
                ? 'linear-gradient(90deg, rgba(4,16,10,0.4) 0%, rgba(4,16,10,0.28) 45%, rgba(4,16,10,0) 100%)'
                : scene
                ? 'linear-gradient(90deg, rgba(20,12,6,0.62) 0%, rgba(20,12,6,0.5) 40%, rgba(20,12,6,0.08) 100%)'
                : 'linear-gradient(90deg, rgba(20,12,6,0.86) 0%, rgba(20,12,6,0.6) 45%, rgba(20,12,6,0.12) 100%)',
          }}
        />
        {scene ? (
          <div className="flex h-full flex-col gap-6 px-5 pb-7 pt-[88px] md:flex-row md:items-center md:gap-4 md:px-10 md:py-0 lg:px-14">
            <div className="max-w-[560px] md:w-[42%] md:max-w-none">{copy}</div>
            <div className="relative ml-0 mr-[104px] mt-24 w-[min(100%,236px)] md:ml-auto md:mr-14 md:mt-20 md:w-[48%] lg:mr-32 lg:w-[440px]">
              <div className="overflow-hidden rounded-[var(--r-md)] shadow-[0_10px_30px_rgba(0,0,0,0.45)] ring-1 ring-[var(--accent)]/55">
                <Image src={PAINTING.src} alt={PAINTING.alt} width={PAINTING.w} height={PAINTING.h} sizes="(min-width: 1024px) 440px, (min-width: 768px) 48vw, 236px" priority className="block h-auto w-full" />
              </div>
              {scene.filter((d) => d.at === 'cluster').map((d) => <DecoImg key={d.src} d={d} />)}
            </div>
          </div>
        ) : (
          <div className="flex h-full items-end px-5 pb-7 md:items-center md:px-10 md:pb-0 lg:px-14">
            <div className="max-w-[560px] md:max-w-[52%] lg:max-w-[560px]">{copy}</div>
          </div>
        )}
        {scene?.filter((d) => d.at === 'hero').map((d) => <DecoImg key={d.src} d={d} />)}
      </div>
    </div>
  )
}
