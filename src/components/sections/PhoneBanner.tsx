'use client'

import Link from 'next/link'
import { useState } from 'react'
import { preload } from 'react-dom'
import { Carousel } from '@/components/ui/Carousel'
import { bannerLink, usePortrait } from '@/lib/banner'
import { imgUrl } from '@/lib/image'
import type { Banner } from '@/lib/storefront-api'

// Sharp up to a 430px phone at 3x, with the portrait framing's 118%.
const photoUrl = (url: string) => imgUrl(url, { w: 828 })

// Home banner below 768px (design direction D, 28/12/2026): a cream card with the headline and link on the left and the
// CMS photo hung on the right. Fixed height, so nothing moves while the photo loads. Colours: .phone-banner in globals.css.
export function PhoneBanner({ banners, className = '' }: { banners: Banner[]; className?: string }) {
  const [index, setIndex] = useState(0)
  // The photo is a CSS background, which browsers find late: on phones, fetch the first one ahead of the painting cards.
  const first = banners[0]?.imageUrl
  if (first) preload(photoUrl(first), { as: 'image', fetchPriority: 'high', media: '(max-width: 767.98px)' })
  return (
    <div className={`phone-banner relative h-[140px] overflow-hidden rounded-[10px] border border-[var(--border-gold)] ${className}`}>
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
        // On the same columns as the slide, so the marks sit under the middle of the photo.
        <div className="phone-banner-cols pointer-events-none absolute inset-x-0 bottom-[-14px]">
          <div role="group" aria-label="Chọn ảnh" className="col-start-2 flex justify-center">
            {banners.map((banner, i) => (
              <button
                key={banner.id}
                type="button"
                aria-label={banner.title ? `Ảnh ${i + 1}: ${banner.title}` : `Ảnh ${i + 1}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className="pointer-events-auto mx-[-11px] grid h-11 w-11 cursor-pointer place-items-center border-0 bg-transparent p-0"
              >
                <span className={`h-0.5 w-4 rounded-[1px] ${i === index ? 'bg-[var(--accent)]' : 'bg-[var(--pb-mark)]'}`} />
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

function Slide({ banner, current }: { banner: Banner; current: boolean }) {
  const link = bannerLink(banner)
  return (
    // The other slides are out of sight: keyboard and screen readers skip them.
    <div inert={!current} className="phone-banner-cols h-full items-stretch">
      <div className="flex min-w-0 flex-col items-start justify-between pt-[15px]">
        {banner.title ? <Headline text={banner.title} /> : <span />}
        {link ? (
          <Link href={link} className="inline-flex min-h-11 min-w-11 items-center gap-[7px] whitespace-nowrap text-[15px] font-semibold text-[var(--accent)] no-underline">
            <span className="border-b border-[var(--gold)] leading-[22px]">Xem ngay</span>
            <svg aria-hidden="true" width="7" height="12" viewBox="0 0 7 12">
              <path d="M1 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col justify-center pb-2">{banner.imageUrl ? <Photo url={banner.imageUrl} /> : null}</div>
    </div>
  )
}

// "A - B": the dash stays with A, and B stays on one line when it fits.
function Headline({ text }: { text: string }) {
  const [, before, dash, after] = text.match(/^(.*?) ([-–—]) (.*)$/) ?? []
  return (
    <div className="phone-banner-title m-0 line-clamp-3 min-w-0 font-heading font-semibold leading-[22px] text-[var(--accent-hover)]">
      {after ? (
        <>
          {`${before}\u00a0${dash} `}
          <span className="inline-block">{after}</span>
        </>
      ) : (
        text
      )}
    </div>
  )
}

function Photo({ url }: { url: string }) {
  const portrait = usePortrait(url)
  return (
    <div
      aria-hidden="true"
      className={`phone-banner-photo ${portrait ? 'phone-banner-photo-portrait' : ''}`}
      style={{ backgroundImage: `url(${photoUrl(url)})` }}
    />
  )
}
