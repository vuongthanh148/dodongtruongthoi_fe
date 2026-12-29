'use client'

import Link from 'next/link'
import { useState } from 'react'
import { preload } from 'react-dom'
import { HeadlineText, ThinChevron } from '@/components/sections/banner-parts'
import { Orn } from '@/components/theme/seasonal/Orn'
import { useSeasonal } from '@/components/theme/seasonal/useSeasonal'
import { Carousel } from '@/components/ui/Carousel'
import { bannerLink, usePortrait } from '@/lib/banner'
import { imgUrl } from '@/lib/image'
import type { Banner } from '@/lib/storefront-api'

const photoUrl = (url: string) => imgUrl(url, { w: 1400 })

// Home banner from 768px (design direction G, 28/12/2026): the phone card's big sister. Cream card, 240px high on tablets
// and 320px from 1024px; headline,
// subtitle, button and carousel controls on the left, the CMS photo hung on the right. Sizes and colours: .desk-banner in
// globals.css, copied from the design (its wide layout starts at 1200px).
export function DeskBanner({ banners, className = '' }: { banners: Banner[]; className?: string }) {
  const art = useSeasonal()
  const [index, setIndex] = useState(0)
  const go = (i: number) => setIndex((i + banners.length) % banners.length)
  const first = banners[0]?.imageUrl
  if (first) preload(photoUrl(first), { as: 'image', fetchPriority: 'high', media: '(min-width: 768px)' })
  return (
    <div className={`desk-banner relative isolate h-[240px] lg:h-[320px] overflow-hidden rounded-lg border border-[var(--border-gold)] ${className}`}>
      {/* Tết: the gold peach blossom, faint, behind everything. */}
      {art?.id === 'tet' ? <Orn src={art.watermark} h={380} right={-70} top={-34} className="z-[-1] max-w-none" style={{ opacity: 0.2 }} /> : null}
      <Carousel
        items={banners}
        currentIndex={index}
        onIndexChange={setIndex}
        showNav={false}
        showDots={false}
        containerStyle={{ height: '100%' }}
        scrollContainerStyle={{ height: '100%', touchAction: 'pan-y' }}
        renderItem={(banner, i) => <Slide banner={banner} current={i === index} />}
      />
      {banners.length > 1 ? (
        <div role="group" aria-label="Chọn ảnh" className="desk-banner-nav absolute bottom-0 flex items-center text-[var(--accent)]">
          <button type="button" aria-label="Ảnh trước" onClick={() => go(index - 1)} className={`${NAV_BTN} w-11`}>
            <ThinChevron left />
          </button>
          {banners.map((banner, i) => (
            <button
              key={banner.id}
              type="button"
              aria-label={banner.title ? `Ảnh ${i + 1}: ${banner.title}` : `Ảnh ${i + 1}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={`${NAV_BTN} w-7`}
            >
              <span className={`h-0.5 w-5 rounded-[1px] ${i === index ? 'bg-[var(--accent)]' : 'bg-[var(--db-mark)]'}`} />
            </button>
          ))}
          <button type="button" aria-label="Ảnh tiếp" onClick={() => go(index + 1)} className={`${NAV_BTN} w-11`}>
            <ThinChevron />
          </button>
        </div>
      ) : null}
    </div>
  )
}

const NAV_BTN = 'grid h-11 cursor-pointer place-items-center border-0 bg-transparent p-0 text-inherit'

function Slide({ banner, current }: { banner: Banner; current: boolean }) {
  const link = bannerLink(banner)
  return (
    // The other slides are out of sight: keyboard and screen readers skip them.
    <div inert={!current} className="desk-banner-cols h-full">
      <div className="desk-banner-copy flex min-w-0 flex-col items-start self-stretch">
        {banner.title ? (
          <div className="desk-banner-title line-clamp-3 font-heading font-semibold text-[var(--accent-hover)]">
            <HeadlineText text={banner.title} />
          </div>
        ) : null}
        {banner.subtitle ? <p className="desk-banner-sub m-0 mt-1.5 line-clamp-2 lg:mt-2 lg:line-clamp-3 text-[var(--text-secondary)]">{banner.subtitle}</p> : null}
        {link ? (
          <Link href={link} className="desk-banner-cta mt-2 inline-flex lg:mt-3.5 min-h-11 items-center gap-[9px] whitespace-nowrap rounded-[6px] border border-[var(--accent)] bg-[var(--accent)] px-5 text-[15px] font-semibold no-underline">
            Xem ngay
            <ThinChevron />
          </Link>
        ) : null}
      </div>
      {banner.imageUrl ? <Photo url={banner.imageUrl} /> : null}
    </div>
  )
}

function Photo({ url }: { url: string }) {
  const portrait = usePortrait(url)
  return (
    <div
      aria-hidden="true"
      className={`desk-banner-photo ${portrait ? 'banner-frame-portrait' : ''}`}
      style={{ backgroundImage: `url(${photoUrl(url)})` }}
    />
  )
}
