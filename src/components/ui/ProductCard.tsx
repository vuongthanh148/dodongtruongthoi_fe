'use client'

import Link from 'next/link'
import { useMemo, useTransition } from 'react'
import { GoldLine } from '@/components/theme/seasonal/GoldLine'
import { ArtPiece } from '@/components/ui/ArtPiece'
import { Skeleton } from '@/components/ui/Skeleton'
import { campaignEndLine, resolveProductSale, roundToThousand, variantSale } from '@/lib/campaign-price'
import { formatVnd } from '@/lib/format'
import { defaultVariantRange, formatRange, priceAtSize } from '@/lib/listing-price'
import { formatMillions } from '@/lib/pdp-price'
import { listingCardHref } from '@/lib/listing-params'
import { ROOM_SIZES } from '@/lib/room-fit'
import { imgUrl } from '@/lib/image'
import { keepLastWords, shortTitle } from '@/lib/short-title'
import { useCampaigns } from '@/lib/use-campaigns'
import type { Product } from '@/lib/types'

interface ProductCardProps {
  product: Product
  compact?: boolean
  noInnerPadding?: boolean
  onOpen?: (bgTone?: string) => void
  /** Index in ROOM_SIZES. The card shows the default variant's price at that size and links with ?size=. */
  sizeIndex?: number | null
  /** Phone only: photo on the left, name and price beside it (saved page). From md it is the normal card. */
  row?: boolean
}

// Design: "5,5–14,5 triệu" across the sizes of the default variant (see listing-price.ts).
function priceText(product: Product): string {
  const { min, max } = defaultVariantRange(product.skus, product.defaultVariant, product.price)
  return formatRange(min, max)
}

// Grid for every list of ProductCards: gap 24 x 12 phone, 32 x 16 tablet, 16 desktop.
export const PRODUCT_GRID = 'grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-3 md:gap-x-4 md:gap-y-8 lg:grid-cols-4 lg:gap-4'

// The photo box is 19:10 at every width. The whole painting sits inside it on one matte, never cropped, and its shadow follows the
// painting (the <img> keeps its own ratio), so photos of different shapes still read as one set.
// One card for every listing. Below lg it is borderless (photo, name, price); lg and up it is a bordered card. A live campaign adds −n%, the struck list price and the end date.
export function ProductCard({ product, onOpen, sizeIndex = null, row = false }: ProductCardProps) {
  const [opening, startOpening] = useTransition()
  const { data: campaigns = [] } = useCampaigns()
  const sale = useMemo(() => resolveProductSale(product, campaigns), [product, campaigns])
  const endLine = sale?.campaign ? campaignEndLine(sale.campaign) : null
  const size = sizeIndex !== null ? ROOM_SIZES[sizeIndex] : undefined
  const href = listingCardHref(product.id, sizeIndex)
  const image = product.images[0]?.url ?? null
  // Chosen size: the default variant's list price at that size; a product without that size keeps its range.
  const atSize = size ? priceAtSize(product.skus, product.defaultVariant, size.code) : null
  let text = priceText(product)
  let shown: number | null = sale ? sale.sale : null
  let struck: number | null = sale ? product.price : null
  let badge = sale?.percent
  if (atSize !== null) {
    const v = variantSale(atSize, product, campaigns)
    if (v.campaign) {
      shown = v.price
      struck = atSize
      badge = v.percent ?? badge
    } else if (sale && product.discountPrice !== undefined && product.price > 0) {
      shown = roundToThousand((atSize * product.discountPrice) / product.price)
      struck = atSize
    } else {
      shown = null
      struck = null
      badge = undefined
      text = formatMillions(atSize)
    }
  }

  function handleClick(e: React.MouseEvent) {
    if (!onOpen || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    startOpening(() => onOpen(product.defaultVariant['bg_tone']))
  }

  return (
    <article
      aria-busy={opening}
      className={`dd-pcard relative flex min-w-0 flex-col ${row ? 'max-md:flex-row max-md:items-center max-md:gap-3' : ''}`}
      style={{ opacity: opening ? 0.55 : 1 }}
    >
      <Link href={href} onClick={handleClick} aria-label={product.title} className={`relative block aspect-[19/10] overflow-hidden rounded-lg bg-[var(--bg-surface-alt)] lg:rounded-none ${row ? 'max-md:w-[42%] max-md:shrink-0' : ''}`}>
        {image ? (
          <span className="absolute inset-1.5 flex items-center justify-center md:inset-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imgUrl(image, { w: 800 })}
              alt={product.title}
              loading="lazy"
              decoding="async"
              className="block max-h-full max-w-full object-contain shadow-[0_1px_2px_rgba(50,20,8,.35),0_4px_8px_-2px_rgba(50,20,8,.35)]"
            />
          </span>
        ) : (
          <ArtPiece label="" pad={6} aspect="auto" style={{ height: '100%' }} />
        )}
        {sale && badge ? (
          <span className="absolute top-2 left-2 promo-badge rounded-full px-2.5 py-0.5 text-[12px] font-semibold tabular-nums">−{badge}%</span>
        ) : null}
      </Link>
      <span className="hidden lg:block"><GoldLine /></span>
      <div className={`flex min-w-0 flex-1 flex-col pt-1.5 md:pt-2 lg:px-3 lg:pb-3 ${row ? 'max-md:pt-0 max-md:pr-10' : ''}`}>
        <h3 className={`m-0 font-body font-semibold leading-5 md:text-[16px] md:leading-[22px] ${row ? 'line-clamp-3 text-[15px] md:line-clamp-2' : 'line-clamp-2 text-[14px]'}`}>
          {/* ::after covers the whole card, so the price is tappable too */}
          <Link href={href} onClick={handleClick} className="after:absolute after:inset-0">
            {keepLastWords(shortTitle(product.title))}
          </Link>
        </h3>
        <div className="mt-0.5 md:mt-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="price-num text-[16px] leading-[22px] md:text-[18px]">{shown !== null ? formatVnd(shown) : text}</span>
            {struck !== null ? <s className="text-[12px] text-[var(--text-muted-strong)] tabular-nums">{formatVnd(struck)}</s> : null}
          </div>
          {endLine ? (
            <span className={`block text-[12px] leading-4 ${endLine.soon ? 'font-semibold text-[var(--accent)]' : 'text-[var(--text-muted-strong)]'}`}>{endLine.text}</span>
          ) : null}
        </div>
      </div>
    </article>
  )
}

export function ProductCardSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <div className="dd-pcard">
      <Skeleton className="aspect-[19/10] rounded-lg lg:rounded-none" />
      <div className="flex flex-col gap-2 pt-2 lg:px-3 lg:pb-3">
        <Skeleton style={{ height: 16, width: '75%' }} />
        {!compact && <Skeleton style={{ height: 13, width: '55%' }} />}
        <Skeleton style={{ height: 14, width: '40%' }} />
      </div>
    </div>
  )
}
