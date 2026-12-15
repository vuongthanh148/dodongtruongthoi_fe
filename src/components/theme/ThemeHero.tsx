'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { ThemeId } from '@/lib/theme-config'
import { useTheme } from './ThemeProvider'

// Decorative item per seasonal theme (transparent WebP, 360w / 720w). Đồng đêm and Mặc định have none.
const ITEMS: Partial<Record<ThemeId, { src: string; src2x: string; ratio: number }>> = {
  tet: { src: '/themes/tet-hoa-dao-360.webp', src2x: '/themes/tet-hoa-dao-720.webp', ratio: 1174 / 1409 },
  christmas: { src: '/themes/christmas-vong-nguyet-que-360.webp', src2x: '/themes/christmas-vong-nguyet-que-720.webp', ratio: 1463 / 1447 },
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
  const item = ITEMS[theme]
  const isCloud = image.startsWith('https://res.cloudinary.com/')
  const srcSet = isCloud ? [640, 1024, 1600].map((w) => `${resized(image, w)} ${w}w`).join(', ') : undefined

  return (
    <div className="mx-auto mb-4 mt-2 w-full px-4 md:px-6 lg:mb-6 lg:max-w-[1344px] lg:px-8 lg:pt-7" data-theme-hero={theme}>
      <div className={`relative isolate h-[340px] overflow-hidden rounded-[var(--r-lg)] md:h-[400px] ${mobileImage ? 'bg-[var(--bg-dark-warm)] md:bg-[var(--bg-dark)]' : 'bg-[var(--bg-dark)]'} lg:h-[440px] lg:rounded-xl xl:h-[480px]`}>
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
              'linear-gradient(90deg, rgba(20,12,6,0.86) 0%, rgba(20,12,6,0.6) 45%, rgba(20,12,6,0.12) 100%)',
          }}
        />
        {item && (
          // Decoration: fixed to the right edge, never over the text column; shrinks on tablet, off on phones.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.src}
            srcSet={`${item.src} 360w, ${item.src2x} 720w`}
            sizes="(min-width: 1024px) 300px, 200px"
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            width={360}
            height={Math.round(360 / item.ratio)}
            className="pointer-events-none absolute right-0 top-0 hidden h-auto w-[190px] select-none md:block lg:w-[280px] xl:w-[320px]"
            style={{ filter: 'drop-shadow(0 8px 18px rgba(0,0,0,0.35))' }}
          />
        )}
        <div className="flex h-full items-end px-5 pb-7 md:items-center md:px-10 md:pb-0 lg:px-14">
          <div className="max-w-[560px] md:max-w-[52%] lg:max-w-[560px]">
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
          </div>
        </div>
      </div>
    </div>
  )
}
