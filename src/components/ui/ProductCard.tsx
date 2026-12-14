'use client'

import Link from 'next/link'
import { useMemo, useTransition } from 'react'
import { IconStar } from '@/components/icons'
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

const badgeMap: Record<NonNullable<Product['badge']>, string> = {
  best_seller: 'Bán chạy',
  new: 'Mới',
  sale: 'Sale',
}

// "khổ 90×170 đến 155×255" from the product's own sizes.
function sizeRange(product: Product): string | null {
  const names = product.sizes.map((s) => s.name).filter(Boolean)
  if (names.length === 0) return null
  return names.length === 1 ? names[0] : `${names[0].replace(/\s*cm$/, '')} đến ${names[names.length - 1]}`
}

// One card for every listing. A live campaign adds −n%, the struck list price and the end date.
export function ProductCard({ product, onOpen }: ProductCardProps) {
  const [opening, startOpening] = useTransition()
  const { data: campaigns = [] } = useCampaigns()
  const sale = useMemo(() => resolveProductSale(product, campaigns), [product, campaigns])
  const endLine = sale?.campaign ? campaignEndLine(sale.campaign) : null
  const href = `/products/${product.id}`
  const image = product.images[0]?.url ?? null
  const range = sizeRange(product)

  function handleClick(e: React.MouseEvent) {
    if (!onOpen || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    startOpening(() => onOpen(product.defaultVariant['bg_tone']))
  }

  const chip = 'absolute top-2 rounded-[4px] px-2 py-0.5 text-[12px] font-semibold'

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
        {sale ? <span className={`${chip} left-2 bg-[var(--accent)] text-white tabular-nums`}>−{sale.percent}%</span> : null}
        {product.badge && badgeMap[product.badge] ? (
          <span className={`${chip} right-2 border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]`}>
            {badgeMap[product.badge]}
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-2 md:px-3 md:pb-3">
        <h3 className="m-0 font-body text-[14px] font-semibold leading-5">
          <Link href={href} onClick={handleClick}>
            {product.title}
          </Link>
        </h3>
        <div className="mt-auto flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="price-num text-[14px] leading-5 md:text-[18px]">{formatVnd(sale ? sale.sale : product.price)}</span>
              {sale ? <s className="text-[12px] text-[var(--text-muted-strong)] tabular-nums">{formatVnd(product.price)}</s> : null}
            </div>
            {range ? <span className="block text-[12px] leading-4 text-[var(--text-muted-strong)]">khổ {range}</span> : null}
            {product.rating > 0 ? (
              <span className="flex items-center gap-1 text-[12px] text-[var(--text-muted-strong)]">
                <IconStar size={11} color="var(--gold-muted)" /> {Number(product.rating.toFixed(1))}
              </span>
            ) : null}
            {endLine ? (
              <span className={`block text-[12px] ${endLine.soon ? 'font-semibold text-[var(--accent)]' : 'text-[var(--text-muted-strong)]'}`}>
                {endLine.text}
              </span>
            ) : null}
          </div>
          <Link href={href} onClick={handleClick} className="dd-btn dd-btn-solid shrink-0">
            Mua
          </Link>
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
