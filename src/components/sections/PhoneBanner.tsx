'use client'

import Link from 'next/link'
import { useState } from 'react'
import { preload } from 'react-dom'
import { Carousel } from '@/components/ui/Carousel'
import { splitHeadline, ThinChevron } from '@/components/sections/banner-parts'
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
    // clip, not hidden: focusing a mark, whose tap area reaches below the card, would scroll a hidden box and shift the photo.
    <div className={`phone-banner relative h-[140px] overflow-hidden supports-[overflow:clip]:overflow-clip rounded-[10px] border border-[var(--border-gold)] ${className}`}>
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
        // The marks are 22px apart, so each tap area is 22px wide and never overlaps its neighbour; the end ones reach 11px out.
        <div className="phone-banner-cols pointer-events-none absolute inset-x-0 bottom-[-14px]">
          <div role="group" aria-label="Chọn ảnh" className="col-start-2 flex justify-center">
            {banners.map((banner, i) => (
              <button
                key={banner.id}
                type="button"
                aria-label={banner.title ? `Ảnh ${i + 1}: ${banner.title}` : `Ảnh ${i + 1}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className="pointer-events-auto grid h-11 w-[22px] shrink-0 cursor-pointer place-items-center border-0 bg-transparent p-0 first:w-[33px] first:pl-[11px] last:w-[33px] last:pr-[11px]"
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
          // The 11px of empty tap area above the words may sit under a fourth headline line.
          <Link href={link} className="-mt-[11px] inline-flex min-h-11 min-w-11 items-center gap-[7px] whitespace-nowrap text-[15px] font-semibold text-[var(--accent)] no-underline">
            <span className="border-b border-[var(--gold)] leading-[22px]">Xem ngay</span>
            <ThinChevron />
          </Link>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col justify-center pb-2">{banner.imageUrl ? <Photo url={banner.imageUrl} /> : null}</div>
    </div>
  )
}

// Never cut: Safari breaks these lines differently from Chrome and can need a fourth line, which the card has room for.
// Each half of "A - B" is its own block, so both browsers start B on a new line.
function Headline({ text }: { text: string }) {
  return (
    <div className="phone-banner-title m-0 w-full min-w-0 shrink-0 font-heading font-semibold leading-[22px] text-[var(--accent-hover)]">
      {splitHeadline(text).map((part) => (
        <span key={part} className="block">
          {part}
        </span>
      ))}
    </div>
  )
}

function Photo({ url }: { url: string }) {
  const portrait = usePortrait(url)
  return (
    <div
      aria-hidden="true"
      className={`phone-banner-photo ${portrait ? 'banner-frame-portrait' : ''}`}
      style={{ backgroundImage: `url(${photoUrl(url)})` }}
    />
  )
}
