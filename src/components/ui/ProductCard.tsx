'use client'

import Link from 'next/link'
import { useMemo, useTransition } from 'react'
import { ArtPiece } from '@/components/ui/ArtPiece'
import { Skeleton } from '@/components/ui/Skeleton'
import { campaignEndLine, resolveProductSale } from '@/lib/campaign-price'
import { formatVnd } from '@/lib/format'
import { imgUrl } from '@/lib/image'
import { useCampaigns } from '@/lib/use-campaigns'
import type { Product } from '@/lib/types'

interface ProductCardProps {
  product: Product
  compact?: boolean
  noInnerPadding?: boolean
  onOpen?: (bgTone?: string) => void
}

// Design: "5,0–13,5 triệu" from the product's own priced SKUs; a single price when they all match.
const million = (n: number) => (n / 1_000_000).toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
function priceText(product: Product): string {
  const prices = product.skus.map((k) => k.list_price ?? k.price).filter((n) => n > 0)
  const min = prices.length ? Math.min(...prices) : product.price
  const max = prices.length ? Math.max(...prices) : product.price
  return max > min ? `${million(min)}–${million(max)} triệu` : formatVnd(min)
}

// One card for every listing. A live campaign adds −n%, the struck list price and the end date.
export function ProductCard({ product, onOpen }: ProductCardProps) {
  const [opening, startOpening] = useTransition()
  const { data: campaigns = [] } = useCampaigns()
  const sale = useMemo(() => resolveProductSale(product, campaigns), [product, campaigns])
  const endLine = sale?.campaign ? campaignEndLine(sale.campaign) : null
  const href = `/products/${product.id}`
  const image = product.images[0]?.url ?? null
  const text = priceText(product)

  function handleClick(e: React.MouseEvent) {
    if (!onOpen || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    startOpening(() => onOpen(product.defaultVariant['bg_tone']))
  }

  return (
    <article
      aria-busy={opening}
      className="dd-card flex flex-col overflow-hidden"
      style={{ opacity: opening ? 0.55 : 1 }}
    >
      <Link href={href} onClick={handleClick} aria-label={product.title} className="relative block aspect-[3/2] bg-[var(--bg-surface-alt)] lg:aspect-[16/10]">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imgUrl(image, { w: 800 })} alt={product.title} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain" />
        ) : (
          <ArtPiece label="" pad={6} aspect="auto" style={{ height: '100%' }} />
        )}
        {sale ? (
          <span className="absolute top-2 left-2 rounded-[4px] bg-[var(--accent)] px-2 py-0.5 text-[12px] font-semibold text-white tabular-nums">−{sale.percent}%</span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-2 md:px-3 md:pb-3">
        <h3 className="m-0 line-clamp-2 min-h-10 font-body text-[14px] font-semibold leading-5">
          <Link href={href} onClick={handleClick}>
            {product.title}
          </Link>
        </h3>
        <div className="mt-auto">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="price-num text-[15px] leading-6 md:text-[18px]">{sale ? formatVnd(sale.sale) : text}</span>
            {sale ? <s className="text-[12px] text-[var(--text-muted-strong)] tabular-nums">{formatVnd(product.price)}</s> : null}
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
    <div className="dd-card overflow-hidden">
      <Skeleton style={{ aspectRatio: '3/2', borderRadius: 0 }} />
      <div style={{ padding: '10px 12px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Skeleton style={{ height: 16, width: '75%' }} />
        {!compact && <Skeleton style={{ height: 13, width: '55%' }} />}
        <Skeleton style={{ height: 14, width: '40%' }} />
      </div>
    </div>
  )
}
