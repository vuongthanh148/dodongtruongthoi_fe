'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import type { ThemeId } from '@/lib/theme-config'
import { useTheme } from './ThemeProvider'

// Decorative item per seasonal theme (transparent WebP, 360w / 720w). Đồng đêm and Mặc định have none.
// Tết composition: the shop's own Cội Nguồn Quê Hương painting framed on the right, a peach-blossom branch growing from the
// painting's right edge toward its centre, a bánh chưng at the painting's foot. Lanterns are part of the banner artwork.
const TET_PAINTING = { src: '/craft-detail/coi-nguon-tong-the.jpg', w: 1600, h: 821, alt: 'Tranh đồng Cội Nguồn Quê Hương trong khung gỗ' }

const ITEMS: Partial<Record<ThemeId, { src: string; src2x: string; ratio: number }>> = {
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
      <div className={`relative isolate overflow-hidden rounded-[var(--r-lg)] ${theme === 'tet' ? 'md:h-[420px] lg:h-[460px] xl:h-[480px]' : 'h-[340px] md:h-[400px] lg:h-[440px] xl:h-[480px]'} ${mobileImage ? 'bg-[var(--bg-dark-warm)] md:bg-[var(--bg-dark)]' : 'bg-[var(--bg-dark)]'} lg:rounded-xl`}>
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
              theme === 'tet'
                ? 'linear-gradient(90deg, rgba(20,12,6,0.62) 0%, rgba(20,12,6,0.5) 40%, rgba(20,12,6,0.08) 100%)'
                : 'linear-gradient(90deg, rgba(20,12,6,0.86) 0%, rgba(20,12,6,0.6) 45%, rgba(20,12,6,0.12) 100%)',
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
        {theme === 'tet' ? (
          <div className="flex h-full flex-col gap-6 px-5 pb-7 pt-[88px] md:flex-row md:items-center md:gap-4 md:px-10 md:py-0 lg:px-14">
            <div className="max-w-[560px] md:w-[42%] md:max-w-none">{copy}</div>
            <div className="relative ml-0 mr-14 mt-10 w-[min(100%,260px)] md:ml-auto md:mr-14 md:mt-20 md:w-[48%] lg:mr-24 lg:w-[460px]">
              <div className="overflow-hidden rounded-[var(--r-md)] shadow-[0_10px_30px_rgba(0,0,0,0.45)] ring-1 ring-[rgba(214,174,99,0.55)]">
                <Image src={TET_PAINTING.src} alt={TET_PAINTING.alt} width={TET_PAINTING.w} height={TET_PAINTING.h} sizes="(min-width: 1024px) 460px, (min-width: 768px) 48vw, 260px" priority className="block h-auto w-full" />
              </div>
              {/* Branch: flipped so its root (stem end) sits at the painting's right edge and the blossoms grow up and toward the centre. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/themes/tet-dao.webp" alt="" aria-hidden="true" width={240} height={288} loading="lazy" className="pointer-events-none absolute bottom-[calc(100%-12px)] right-0 h-auto w-[84px] -scale-x-100 select-none md:w-[120px] lg:w-[150px]" style={{ filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.35))' }} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/themes/tet-banh-chung.webp" alt="" aria-hidden="true" width={180} height={162} loading="lazy" className="pointer-events-none absolute -bottom-1 -right-[52px] h-auto w-[48px] select-none md:-right-[56px] md:w-[52px] lg:-right-[88px] lg:w-[80px]" style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.4))' }} />
            </div>
          </div>
        ) : (
          <div className="flex h-full items-end px-5 pb-7 md:items-center md:px-10 md:pb-0 lg:px-14">
            <div className="max-w-[560px] md:max-w-[52%] lg:max-w-[560px]">{copy}</div>
          </div>
        )}
      </div>
    </div>
  )
}
