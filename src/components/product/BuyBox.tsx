'use client'

import { keepLastWords } from '@/lib/short-title'
import { useEffect, useRef } from 'react'
import { IconHeart, IconStar } from '@/components/icons'
import { OptionGroup, SwatchGroup } from '@/components/product/OptionGroup'
import type { OptionGroupModel } from '@/components/product/product-options'
import { StorageAlert } from '@/components/ui/StorageAlert'
import { Roll } from '@/components/ui/Roll'
import { ShareSheet } from '@/components/ui/ShareSheet'
import { campaignEndLine, type CampaignRule } from '@/lib/campaign-price'
import { SOCIAL_LINKS } from '@/lib/constants'
import { FEEDBACK_COPY, PDP_COPY } from '@/lib/content-data'
import { TRUST_TICKS } from '@/lib/delivery'
import { formatVnd } from '@/lib/format'
import type { Product } from '@/lib/types'

export type CartState = 'idle' | 'added'

interface BuyBoxProps {
  product: Product
  /** One line under the title: the story's short line, else the CMS subtitle. */
  shortLine: string
  groups: OptionGroupModel[]
  config: string
  available: boolean
  basePrice: number
  currentPrice: number
  percent?: string
  campaign: CampaignRule | null
  share: { path: string; image: string | null; summary: string }
  isSaved: boolean
  /** Successful toggles by the customer (save and un-save, 0 on load): restarts the heart motion, never on load. */
  saveToggles: number
  /** Failed writes in a row (0 = none): the browser refused to store the cart or saved list. */
  storageFailures: number
  onToggleSave: () => void
  cartState: CartState
  buying: boolean
  /** Gets the clicked button, so the add-to-cart flight can start from it. */
  onAddToCart: (button: HTMLElement) => void
  onBuyNow: () => void
}

const ICON_BTN =
  'press grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border bg-[var(--bg-card)] p-0'

// Phone: plain column. Tablet: card. Desktop: card that sticks under the header. When it is taller than the
// window it scrolls with the page until its bottom shows, then sticks, so the buy buttons are never hidden (--box-h).
export function BuyBox({
  product,
  shortLine,
  groups,
  config,
  available,
  basePrice,
  currentPrice,
  percent,
  campaign,
  share,
  isSaved,
  saveToggles,
  storageFailures,
  onToggleSave,
  cartState,
  buying,
  onAddToCart,
  onBuyNow,
}: BuyBoxProps) {
  const endLine = campaign ? campaignEndLine(campaign) : null
  const boxRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const watcher = new ResizeObserver(() => el.style.setProperty('--box-h', `${el.offsetHeight}px`))
    watcher.observe(el)
    return () => watcher.disconnect()
  }, [])
  return (
    <div ref={boxRef} className="dd-card-md flex min-w-0 flex-col gap-3 md:p-5 lg:sticky lg:top-[min(113px,calc(100vh-var(--box-h,960px)-16px))] lg:self-start">
      <div>
        <div className="relative min-h-11 pr-[104px]">
          <h1 className="m-0 text-[20px] font-semibold leading-[26px] md:text-[22px] md:leading-[28px]">{keepLastWords(product.title)}</h1>
          <div className="absolute top-0 right-0 flex gap-2">
            <button
              type="button"
              onClick={onToggleSave}
              aria-pressed={isSaved}
              aria-label={isSaved ? PDP_COPY.unsaveLabel : PDP_COPY.saveLabel}
              className={`${ICON_BTN} ${isSaved ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-[var(--border)] text-[var(--text-primary)]'}`}
            >
              <span
                key={saveToggles}
                data-heart={saveToggles > 0 ? (isSaved ? 'on' : 'off') : undefined}
                className="relative grid place-items-center"
              >
                <IconHeart size={20} color="currentColor" />
                <span data-on={isSaved ? '' : undefined} className="heart-fill absolute inset-0 grid place-items-center">
                  <IconHeart size={20} color="currentColor" filled />
                </span>
              </span>
            </button>
            <div className="relative h-11 w-11 shrink-0">
              <ShareSheet title={product.title} path={share.path} image={share.image} summary={share.summary} />
            </div>
          </div>
        </div>

        {shortLine ? <p className="m-0 mt-0.5 text-body leading-[22px] text-[var(--text-secondary)] md:leading-[24px]">{shortLine}</p> : null}

        {product.reviewCount > 0 && (
          <div className="mt-1 flex items-center gap-2 text-[14px] text-[var(--text-muted-strong)]">
            <span className="flex gap-0.5 text-[var(--gold)]" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((i) => (
                <IconStar key={i} size={14} color={i <= Math.round(product.rating) ? 'currentColor' : 'var(--border)'} />
              ))}
            </span>
            <span>
              {product.rating.toFixed(1)} · {product.reviewCount} đánh giá
            </span>
          </div>
        )}

        {/* Price; with a campaign: struck list price, −n% and the end date */}
        <div aria-live="polite" className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-2">
          {available ? (
            <span className="price-num text-[24px] md:text-[28px] leading-[30px] md:leading-[32px]">{formatVnd(currentPrice)}</span>
          ) : (
            <span role="status" className="text-body font-semibold leading-[24px] text-[var(--accent)]">
              Tổ hợp này hiện không có. Vui lòng chọn kích thước hoặc tùy chọn khác.
            </span>
          )}
          {campaign && percent ? (
            <>
              <s className="text-body text-[var(--text-muted-strong)] tabular-nums">{formatVnd(basePrice)}</s>
              <span className="promo-badge inline-flex h-7 items-center rounded-[4px] px-2 font-body text-[14px] font-bold tabular-nums">
                −{percent}%
              </span>
            </>
          ) : null}
        </div>
        {campaign && endLine && (
          <div className="promo-notice mt-2 flex flex-wrap items-center justify-between gap-2 rounded-[6px] px-3.5 py-2.5">
            <span className="text-[14px] font-semibold text-[var(--text-primary)]">
              {campaign.name} · {PDP_COPY.campaignSaving(formatVnd(basePrice - currentPrice))}
            </span>
            <span className={`text-[14px] ${endLine.soon ? 'font-semibold text-[var(--accent)]' : 'text-[var(--text-muted-strong)]'}`}>
              {endLine.text}
            </span>
          </div>
        )}
        {config ? <div className={`${campaign ? 'mt-1.5 ' : ''}text-body leading-[22px] text-[var(--text-muted-strong)]`}>{config}</div> : null}
      </div>

      {groups.map((group) =>
        group.kind === 'swatches' ? (
          <SwatchGroup key={group.key} label={group.label} hint={group.hint} items={group.items} />
        ) : (
          <OptionGroup key={group.key} label={group.label} hint={group.hint} items={group.items} />
        )
      )}

      <button
        type="button"
        onClick={onBuyNow}
        disabled={!available || buying}
        aria-busy={buying}
        className="dd-btn dd-btn-solid hidden h-12 w-full md:flex"
      >
        {buying ? 'Đang chuyển…' : PDP_COPY.buyNow}
      </button>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={(e) => onAddToCart(e.currentTarget)}
          disabled={!available}
          aria-disabled={cartState !== 'idle' ? true : undefined}
          className="dd-btn bg-[var(--bg-card)]"
        >
          <Roll
            value={cartState === 'added' ? FEEDBACK_COPY.added : PDP_COPY.addToCart}
            dir={cartState === 'added' ? 1 : -1}
          />
        </button>
        <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noopener noreferrer" className="dd-btn no-underline">
          Nhắn Zalo
        </a>
      </div>

      <StorageAlert failures={storageFailures} className="leading-6" />

      <ul className="m-0 grid list-none gap-0.5 p-0 text-body leading-[24px] md:gap-2">
        {TRUST_TICKS.map((line) => (
          <li key={line}>
            <span aria-hidden="true" className="mr-1.5 text-[var(--accent)]">
              ✓
            </span>
            {line}
          </li>
        ))}
      </ul>
    </div>
  )
}
