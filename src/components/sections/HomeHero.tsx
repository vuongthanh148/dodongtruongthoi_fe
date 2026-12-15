'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { IconChevron } from '@/components/icons'
import { Container } from '@/components/layout/Container'
import { Carousel } from '@/components/ui/Carousel'
import { HOTLINE_TEL, SOCIAL_LINKS } from '@/lib/constants'
import { formatVnd } from '@/lib/format'
import { imgUrl } from '@/lib/image'
import type { Banner } from '@/lib/storefront-api'
import type { Product } from '@/lib/types'

const HEIGHT = 'h-[216px] md:h-[260px] lg:h-[320px]'

function goldButton() {
  return 'dd-btn border-[var(--gold)] bg-[var(--gold)] text-[var(--primitive-ink-900)]'
}

// Banner photo. Landscape photos fill the banner. Portrait shop photos (product in the lower part,
// caption and sky above) would crop to the wrong middle band, so they sit on the right, fade in from the
// left under the copy, and show their lower part: the product stays visible beside the headline.
function BannerPhoto({ url }: { url: string }) {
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
      className={portrait ? 'banner-photo banner-photo-portrait' : 'banner-photo'}
      style={{ backgroundImage: `url(${url})` }}
    />
  )
}

function BannerSlides({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0)
  const go = (i: number) => setIndex(((i % banners.length) + banners.length) % banners.length)
  const arrow = 'absolute top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/45'

  return (
    <div className={`relative overflow-hidden rounded-[var(--r-lg)] bg-[var(--bg-dark-warm)] ${HEIGHT}`}>
      <Carousel
        items={banners}
        currentIndex={index}
        onIndexChange={setIndex}
        autoScrollMs={7000}
        navColor="light"
        showNav={false}
        showDots={false}
        containerStyle={{ position: 'relative', height: '100%' }}
        scrollContainerStyle={{ height: '100%', touchAction: 'pan-y' }}
        renderItem={(banner) => {
          const href = banner.linkUrl?.trim()
          return (
            <div
              className="relative h-full w-full overflow-hidden text-[var(--text-on-dark)]"
            >
              {banner.imageUrl ? <BannerPhoto url={imgUrl(banner.imageUrl, { w: 1400 })} /> : null}
              <div className="absolute inset-0 bg-gradient-to-r from-[rgba(20,14,9,0.86)] via-[rgba(20,14,9,0.45)] to-transparent" />
              <div className="relative flex h-full max-w-[420px] flex-col items-start justify-center gap-2 px-4 md:gap-3 md:px-7">
                {banner.title && (
                  <div className="font-heading text-[19px] font-semibold leading-tight md:text-[28px] lg:text-[34px]">{banner.title}</div>
                )}
                {banner.subtitle && <p className="m-0 line-clamp-3 text-[13px] leading-normal md:text-[14px]">{banner.subtitle}</p>}
                {href && href !== 'null' && href !== 'undefined' && (
                  <Link href={href} className={goldButton()}>
                    Xem ngay
                  </Link>
                )}
              </div>
            </div>
          )
        }}
      />
      {banners.length > 1 && (
        <>
          <button type="button" onClick={() => go(index - 1)} aria-label="Ảnh trước" className={`${arrow} right-16`} style={{ top: 'auto', bottom: -14 }}>
            <IconChevron dir="left" size={14} color="white" />
          </button>
          <button type="button" onClick={() => go(index + 1)} aria-label="Ảnh tiếp" className={`${arrow} right-3`} style={{ top: 'auto', bottom: -14 }}>
            <IconChevron dir="right" size={14} color="white" />
          </button>
        </>
      )}
    </div>
  )
}

function ProductHero({ product }: { product: Product }) {
  const image = product.images[0]?.url
  return (
    <div className={`grid overflow-hidden rounded-[var(--r-lg)] bg-[var(--bg-dark-warm)] text-[var(--text-on-dark)] md:grid-cols-[310px_minmax(0,1fr)] lg:grid-cols-[360px_minmax(0,1fr)] ${HEIGHT} grid-rows-[152px_64px] md:grid-rows-1`}>
      <div className="flex min-w-0 items-center justify-between gap-2 px-3 md:order-1 md:flex-col md:items-start md:justify-center md:gap-3 md:px-7">
        <div className="min-w-0">
          <h1 className="m-0 text-[19px] font-semibold leading-tight md:text-[28px] lg:text-[34px]">{product.title}</h1>
          <p className="m-0 mt-2 hidden text-[14px] leading-normal text-[var(--text-on-dark-muted)] md:block">Chạm nổi trên đồng, làm tại Đại Bái.</p>
          <div className="text-[14px] font-bold text-[var(--gold)] md:mt-2 md:text-[22px]">
            {formatVnd(product.price)}
            {product.sizes[0] && <span className="ml-2 text-[13px] font-normal text-[var(--text-on-dark-muted)]">khổ {product.sizes[0].name}</span>}
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Link href={`/products/${product.id}`} className={goldButton()}>
            Mua ngay
          </Link>
          {product.id.includes('coi-nguon') && (
            <Link href="/tranh-dong-coi-nguon" className="dd-btn hidden border-[var(--text-on-dark-subtle)] text-[var(--text-on-dark)] md:inline-flex">
              Xem kỹ tranh
            </Link>
          )}
        </div>
      </div>
      <Link href={`/products/${product.id}`} aria-label={product.title} className="relative order-first min-h-0 md:order-2 md:m-4">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imgUrl(image, { w: 1200 })} alt={product.title} className="absolute inset-0 h-full w-full object-contain" />
        ) : (
          <span className="bronze-art absolute inset-0 rounded" />
        )}
      </Link>
    </div>
  )
}

function SideTile({ title, body, cta, href }: { title: string; body: string; cta: string; href: string }) {
  return (
    <a href={href} className="flex min-h-[80px] flex-col justify-center gap-1 rounded-[var(--r-md)] border border-[var(--border-gold)] bg-[var(--bg-card)] shadow-[var(--shadow-soft)] px-3 py-2.5 lg:gap-2 lg:px-5">
      <span className="font-heading text-[16px] font-semibold leading-tight text-[var(--accent)] lg:text-[22px]">{title}</span>
      <span className="hidden text-[13px] leading-snug text-[var(--text-secondary)] lg:block">{body}</span>
      <span className="text-[14px] font-semibold text-[var(--accent)] underline">{cta} →</span>
    </a>
  )
}

export function HomeSideTiles({ className = '' }: { className?: string }) {
  return (
    <div className={className}>
      <SideTile title="Khắc tên, khắc logo" body="Muốn ghi tên người tặng hay logo công ty thì nhắn trước khi xưởng làm." cta="Nhắn Zalo" href={SOCIAL_LINKS.zalo} />
      <SideTile title="Hỗ trợ lắp đặt" body="Miễn phí nếu ở gần, tiện chuyến giao. Gọi hỏi trước." cta="Gọi hỏi" href={HOTLINE_TEL} />
    </div>
  )
}

// CMS banners fill the main slot; without banners the Cội Nguồn painting does.
export function HomeHero({ banners, products }: { banners: Banner[]; products: Product[] }) {
  const lead = products.find((p) => p.id.includes('coi-nguon')) ?? products[0]
  if (banners.length === 0 && !lead) return null
  return (
    <Container className="mt-2 md:mt-3">
      <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-[minmax(0,1fr)_344px] lg:gap-4">
        <div className="min-w-0">
          {banners.length > 0 ? (
            <>
              <h1 className="sr-only">Tranh đồng Đại Bái · Đồ Đồng Trường Thơi</h1>
              <BannerSlides banners={banners} />
            </>
          ) : (
            <ProductHero product={lead} />
          )}
        </div>
        <HomeSideTiles className="hidden grid-cols-2 gap-2 md:grid lg:grid-cols-1 lg:grid-rows-2 lg:gap-4" />
      </div>
    </Container>
  )
}
