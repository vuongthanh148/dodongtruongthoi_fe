'use client'

import { IconHeart, IconPhone, IconStar } from '@/components/icons'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Container } from '@/components/layout/Container'
import { Footer } from '@/components/layout/Footer'
import { DeskHeader } from '@/components/layout/Header'
import { TopBar } from '@/components/layout/TopBar'
import { ArtPiece } from '@/components/ui/ArtPiece'
import { BottomActionBar } from '@/components/ui/BottomActionBar'
import { ZoomImage } from '@/components/pdp/ZoomImage'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { PRODUCT_GRID, ProductCard, ProductCardSkeleton } from '@/components/ui/ProductCard'
import { ShareSheet } from '@/components/ui/ShareSheet'
import { VariantSwatch } from '@/components/ui/VariantSwatch'
import { campaignEndLine, variantSale } from '@/lib/campaign-price'
import { formatVnd } from '@/lib/format'
import { ROOM_SIZES, parseKho } from '@/lib/room-fit'
import { HOTLINE_TEL, HOTLINE, SOCIAL_LINKS } from '@/lib/constants'
import { DEFAULT_PLACE_LABELS, DEFAULT_SPEC_LABELS, ZODIAC } from '@/lib/data'
import { PDP_COPY } from '@/lib/content-data'
import { pickVariantImage } from '@/lib/image'
import { productPath } from '@/lib/product-links'
import { variantPrice } from '@/lib/sku'
import {
  getSavedProducts,
  toggleSavedProduct,
  upsertCartItem,
} from '@/lib/storage'
import {
  fetchProduct,
  fetchProductReviews,
  fetchProducts,
  fetchSettings,
  parseLabelOverrides,
  submitReview,
} from '@/lib/storefront-api'
import { SWR_KEYS } from '@/lib/swr-keys'
import type { Product, SavedProductVariant, VariantOption } from '@/lib/types'
import { useCampaigns } from '@/lib/use-campaigns'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Suspense, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { SearchParamsBridge } from '@/components/SearchParamsBridge'
import useSWR from 'swr'
import { attrLabel } from '@/lib/variant-labels'
import { productImageAlt } from '@/lib/image-alt'
import { formatPhone } from '@/lib/format'

type TabId = 'description' | 'meaning' | 'specs' | 'reviews'
type ReviewFormErrors = { name?: string; rating?: string; body?: string }

const TABS: { id: TabId; label: string }[] = [
  { id: 'description', label: PDP_COPY.tabs.description },
  { id: 'meaning', label: PDP_COPY.tabs.meaning },
  { id: 'specs', label: PDP_COPY.tabs.specs },
  { id: 'reviews', label: PDP_COPY.tabs.reviews },
]

const reviewFieldStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '10px 12px',
  border: '1px solid var(--border)',
  borderRadius: 6,
  background: 'var(--bg-card)',
  color: 'var(--text-primary)',
  fontFamily: 'var(--font-body)',
  fontSize: 15,
  outline: 'none',
}

const reviewErrorStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 13,
  color: 'var(--accent)',
}

// Option buttons: selected = accent border + subtle accent fill.
function optionClass(on: boolean) {
  return `flex min-h-[44px] flex-col items-start justify-center gap-0.5 whitespace-nowrap rounded-[6px] px-3.5 py-2 font-body text-[14px] transition-colors ${
    on
      ? 'border-[1.5px] border-[var(--accent)] bg-[var(--accent-subtle)] font-semibold text-[var(--accent)]'
      : 'border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
  }`
}

function pickQueryAttrs(options: VariantOption[], params: URLSearchParams): Record<string, string> {
  const out: Record<string, string> = {}
  for (const option of options) {
    const value = params.get(option.key)
    if (value && option.values.includes(value)) out[option.key] = value
  }
  return out
}

function OptionRow({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-3 text-[13px]">
        <span className="font-medium text-[var(--bronze)]">{label}</span>
        <span className="text-right text-[var(--text-secondary)]">{value}</span>
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

function ReviewForm({ productId }: { productId: string }) {
  const idPrefix = useId()
  const [reviewerName, setReviewerName] = useState('')
  const [rating, setRating] = useState(0)
  const [content, setContent] = useState('')
  const [errors, setErrors] = useState<ReviewFormErrors>({})
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return

    const nextErrors: ReviewFormErrors = {}
    if (!reviewerName.trim()) nextErrors.name = 'Vui lòng nhập tên'
    if (rating < 1) nextErrors.rating = 'Vui lòng chọn số sao'
    if (content.trim().length < 10) nextErrors.body = 'Nội dung tối thiểu 10 ký tự'
    setErrors(nextErrors)
    setStatus('idle')
    if (Object.keys(nextErrors).length > 0) return

    setSending(true)
    const ok = await submitReview(productId, {
      reviewerName: reviewerName.trim(),
      rating,
      body: content.trim(),
    })
    setSending(false)

    if (ok) {
      setReviewerName('')
      setRating(0)
      setContent('')
      setStatus('success')
    } else {
      setStatus('error')
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mt-4 flex flex-col gap-4 border-t border-[var(--border-soft)] pt-5"
    >
      <p className="eyebrow m-0">{PDP_COPY.reviewFormTitle}</p>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${idPrefix}-name`} className="text-[14px] text-[var(--text-secondary)]">
          Tên của bạn
        </label>
        <input
          id={`${idPrefix}-name`}
          type="text"
          value={reviewerName}
          onChange={(e) => {
            setReviewerName(e.target.value)
            setErrors((prev) => ({ ...prev, name: undefined }))
          }}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? `${idPrefix}-name-error` : undefined}
          style={reviewFieldStyle}
        />
        {errors.name && (
          <p id={`${idPrefix}-name-error`} style={reviewErrorStyle}>
            {errors.name}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <span id={`${idPrefix}-rating-label`} className="text-[14px] text-[var(--text-secondary)]">
          Số sao
        </span>
        <div
          role="group"
          aria-labelledby={`${idPrefix}-rating-label`}
          aria-describedby={errors.rating ? `${idPrefix}-rating-error` : undefined}
          className="flex gap-1"
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              aria-label={`${star} sao`}
              aria-pressed={rating === star}
              onClick={() => {
                setRating(star)
                setErrors((prev) => ({ ...prev, rating: undefined }))
              }}
              className="h-11 w-11 p-0 text-[26px] leading-none"
              style={{ color: star <= rating ? 'var(--gold)' : 'var(--border)', background: 'transparent', border: 'none', cursor: 'pointer' }}
            >
              ★
            </button>
          ))}
        </div>
        {errors.rating && (
          <p id={`${idPrefix}-rating-error`} style={reviewErrorStyle}>
            {errors.rating}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${idPrefix}-body`} className="text-[14px] text-[var(--text-secondary)]">
          Nội dung đánh giá
        </label>
        <textarea
          id={`${idPrefix}-body`}
          rows={4}
          value={content}
          onChange={(e) => {
            setContent(e.target.value)
            setErrors((prev) => ({ ...prev, body: undefined }))
          }}
          aria-invalid={Boolean(errors.body)}
          aria-describedby={errors.body ? `${idPrefix}-body-error` : undefined}
          style={{ ...reviewFieldStyle, resize: 'vertical' }}
        />
        {errors.body && (
          <p id={`${idPrefix}-body-error`} style={reviewErrorStyle}>
            {errors.body}
          </p>
        )}
      </div>

      {status === 'success' && (
        <p role="status" className="m-0 text-[14px] text-[var(--text-secondary)]">
          Cảm ơn bạn! Đánh giá sẽ hiển thị sau khi được duyệt.
        </p>
      )}
      {status === 'error' && (
        <p role="alert" style={reviewErrorStyle}>
          Không gửi được đánh giá, vui lòng thử lại.
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="h-[46px] rounded-[6px] bg-[var(--accent)] font-body text-[15px] font-semibold text-white"
      >
        Gửi đánh giá
      </button>
    </form>
  )
}

const ART_BGS = ['gold', 'red', 'bronze', 'dark'] as const
const ART_FRAMES = ['bronze', 'gold', 'dark', 'carved'] as const
type ArtBg = (typeof ART_BGS)[number]
type ArtFrame = (typeof ART_FRAMES)[number]

function asArtBg(value: string | undefined): ArtBg {
  return (ART_BGS as readonly string[]).includes(value ?? '') ? (value as ArtBg) : 'gold'
}

function asArtFrame(value: string | undefined): ArtFrame {
  return (ART_FRAMES as readonly string[]).includes(value ?? '') ? (value as ArtFrame) : 'bronze'
}

function ProductDetailPageInner({
  productId,
  initialProduct,
  seoContent,
}: {
  productId: string
  initialProduct: Product
  seoContent?: React.ReactNode
}) {
  const router = useRouter()
  const { data: campaigns = [] } = useCampaigns()

  const [urlParams, setUrlParams] = useState<URLSearchParams | null>(null)
  const handleUrlParams = useCallback((params: URLSearchParams) => setUrlParams(params), [])

  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string>>({})
  const [sizeId, setSizeId] = useState('')
  const [activeTab, setActiveTab] = useState<TabId>('description')
  const [savedVariants, setSavedVariants] = useState<SavedProductVariant[]>([])
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const carouselRef = useRef<HTMLDivElement | null>(null)
  const touchStartXRef = useRef<number | null>(null)

  const querySizeId = urlParams?.get('sizeId') ?? ''

  // The server already resolved this via initialProduct (page.tsx calls notFound()
  // otherwise), so product is never null on first render. SWR's isLoading flag
  // ignores fallbackData and can read true anyway during the SSR pass, so gate
  // on product nullability instead rather than risk hiding real content.
  const { data: product = null } = useSWR(
    SWR_KEYS.product(productId),
    () => fetchProduct(productId).then((p) => p || null),
    { fallbackData: initialProduct }
  )

  const { data: reviews = [] } = useSWR(
    product ? SWR_KEYS.reviews(product.id) : null,
    product ? () => fetchProductReviews(product.id) : null
  )

  const { data: relatedProducts = [], isLoading: relatedLoading } = useSWR(
    product?.categoryId ? SWR_KEYS.productsByCategory(product.categoryId) : null,
    product?.categoryId
      ? () =>
          fetchProducts({ category: product.categoryId, limit: 8 }).then((ps) =>
            ps.filter((p) => p.id !== product.id).slice(0, 4)
          )
      : null
  )

  const { data: settings = {} } = useSWR(SWR_KEYS.settings, fetchSettings)

  const labelOverrides = useMemo(() => parseLabelOverrides(settings), [settings])
  const placeLabels = useMemo(
    () => ({ ...DEFAULT_PLACE_LABELS, ...labelOverrides.placeLabels }),
    [labelOverrides.placeLabels]
  )
  const specLabels = useMemo(
    () => ({ ...DEFAULT_SPEC_LABELS, ...labelOverrides.specLabels }),
    [labelOverrides.specLabels]
  )

  // Options from the URL (shared links, saved items) fill in under the user's own picks.
  const queryAttrs = useMemo(
    () => (product && urlParams ? pickQueryAttrs(product.variantOptions, urlParams) : {}),
    [product, urlParams]
  )
  const resolvedAttrs = useMemo(
    () => ({ ...(product?.defaultVariant ?? {}), ...queryAttrs, ...selectedAttrs }),
    [product, queryAttrs, selectedAttrs]
  )
  const activeImage = useMemo(
    () => (product ? pickVariantImage(product.images, resolvedAttrs) : null),
    [product, resolvedAttrs]
  )
  // ?kho=127x237 (from the size picker) preselects the size with that code, under the customer's own pick and ?sizeId.
  const khoIndex = parseKho(urlParams?.get('kho'))
  const khoSizeId = khoIndex !== null ? (product?.sizes.find((size) => size.code === ROOM_SIZES[khoIndex].code)?.id ?? '') : ''
  const resolvedSizeId = sizeId || querySizeId || khoSizeId || (product?.sizes[0]?.id ?? '')
  const selectedSize = product?.sizes.find((size) => size.id === resolvedSizeId) ?? product?.sizes[0]

  // List price for this size and these options, then the campaign that applies to it.
  // null = this combination is not sold: no price, no add to cart.
  const listPrice = product ? variantPrice(product, selectedSize?.code, resolvedAttrs) : null
  const available = listPrice !== null
  const basePrice = listPrice ?? 0
  const priceView = product && available ? variantSale(basePrice, product, campaigns) : null
  const campaign = priceView?.campaign ?? null
  const currentPrice = priceView?.price ?? basePrice
  const isSaved = product ? savedVariants.some((v) => v.productId === product.id) : false
  const imageCount = (product?.images.length ?? 0) > 0 ? (product?.images.length ?? 0) : 1

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSavedVariants(getSavedProducts())
  }, [])

  // Exact price (campaign applied) if this option value were chosen with the rest of the current selection; null = not sold.
  function optionPrice(key: string, value: string): number | null {
    if (!product) return null
    const list = variantPrice(product, selectedSize?.code, { ...resolvedAttrs, [key]: value })
    return list === null ? null : variantSale(list, product, campaigns).price
  }

  function scrollToImage(index: number) {
    const container = carouselRef.current
    if (!container) {
      return
    }

    const clampedIndex = Math.max(0, Math.min(index, imageCount - 1))
    container.scrollTo({ left: container.clientWidth * clampedIndex, behavior: 'smooth' })
    setActiveImageIndex(clampedIndex)
  }

  function handleCarouselTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    touchStartXRef.current = event.changedTouches[0]?.clientX ?? null
  }

  function handleCarouselTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const startX = touchStartXRef.current
    const endX = event.changedTouches[0]?.clientX
    touchStartXRef.current = null

    if (startX === null || endX === undefined) {
      return
    }

    const deltaX = startX - endX
    const swipeThreshold = 35
    if (deltaX > swipeThreshold) {
      scrollToImage(activeImageIndex + 1)
    } else if (deltaX < -swipeThreshold) {
      scrollToImage(activeImageIndex - 1)
    }
  }

  function handleCarouselKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      scrollToImage(activeImageIndex + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      scrollToImage(activeImageIndex - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      scrollToImage(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      scrollToImage(imageCount - 1)
    }
  }

  function toggleSave() {
    if (!product) return
    setSavedVariants(toggleSavedProduct(product.id, resolvedAttrs, selectedSize?.id))
  }

  const [cartState, setCartState] = useState<'idle' | 'adding' | 'added'>('idle')
  const [buying, setBuying] = useState(false)
  // Synchronous guard: two clicks in the same frame both see state 'idle', a ref does not.
  const cartLock = useRef(false)

  function addToCart() {
    if (!product || !available || cartLock.current) return
    cartLock.current = true
    setCartState('adding')
    window.setTimeout(() => setCartState('added'), 350)
    window.setTimeout(() => {
      setCartState('idle')
      cartLock.current = false
    }, 2600)
    upsertCartItem({
      productId: product.id,
      productTitle: product.title,
      sizeId: selectedSize?.id,
      sizeLabel: selectedSize?.name,
      selectedAttrs: resolvedAttrs,
      quantity: 1,
      unitPrice: currentPrice,
      variantImageUrl: (activeImage ?? product.images[0])?.url,
    })
  }

  function buyNow() {
    if (!available || buying) return
    setBuying(true)
    addToCart()
    router.push('/cart')
  }

  if (!product) {
    return (
      <div className="paper dd-page flex min-h-screen items-center justify-center" style={{ backgroundColor: 'var(--bg-page)' }}>
        <div className="text-[15px] text-[var(--text-muted-strong)]">Không tìm thấy sản phẩm</div>
      </div>
    )
  }

  const sharePath = productPath(product.id, { sizeId: selectedSize?.id, attrs: resolvedAttrs })
  const recap = [
    ...product.variantOptions.map((o) => `${o.label} ${resolvedAttrs[o.key] ?? '—'}`),
    selectedSize?.name,
  ]
    .filter(Boolean)
    .join(' · ')
  const endLine = campaign ? campaignEndLine(campaign) : null
  const placeRows = product.purpose.place
  const zodiacRows = product.zodiacIds?.length > 0
    ? product.zodiacIds
        .map((id) => ZODIAC.find((z) => z.id === id))
        .filter((z): z is (typeof ZODIAC)[0] => z !== undefined)
    : ZODIAC
  const specEntries = Object.entries(product.specs)
  const reviewCountLabel = `${product.reviewCount} đánh giá`

  const saveButton = (
    <button
      type="button"
      onClick={toggleSave}
      aria-pressed={isSaved}
      aria-label={isSaved ? PDP_COPY.unsaveLabel : PDP_COPY.saveLabel}
      className={`grid h-[50px] w-[50px] shrink-0 place-items-center rounded-[6px] border bg-[var(--bg-card)] ${
        isSaved ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-[var(--border)] text-[var(--text-primary)]'
      }`}
    >
      <IconHeart size={20} color="currentColor" filled={isSaved} />
    </button>
  )

  return (
    <div className="paper dd-page pb-24 md:pb-0" style={{ backgroundColor: 'var(--bg-page)', minHeight: '100vh' }}>
      <Suspense fallback={null}>
        <SearchParamsBridge onParams={handleUrlParams} />
      </Suspense>


      <DeskHeader />
      <TopBar
        onOpenSaved={() => router.push('/saved')}
        savedCount={savedVariants.length}
      />
      <Breadcrumbs
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'Tất cả sản phẩm', href: '/products' },
          { label: product.title },
        ]}
      />

      <Container className="pt-1">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start lg:gap-6">
          {/* Gallery: main image on a surface panel, thumbnails below */}
          <div className="min-w-0">
            <div>
              <div className="relative overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--bg-card)]">
                <div
                  ref={carouselRef}
                  className="noscroll flex overflow-x-auto"
                  style={{ aspectRatio: '4/3', scrollBehavior: 'smooth', scrollSnapType: 'x mandatory' }}
                  tabIndex={0}
                  role="region"
                  aria-label="Ảnh sản phẩm"
                  onTouchStart={handleCarouselTouchStart}
                  onTouchEnd={handleCarouselTouchEnd}
                  onKeyDown={handleCarouselKeyDown}
                  onScroll={(e) => {
                    const element = e.currentTarget
                    const slideWidth = element.scrollWidth / imageCount
                    const newIndex = Math.round(element.scrollLeft / slideWidth)
                    setActiveImageIndex(Math.min(newIndex, imageCount - 1))
                  }}
                >
                  {product.images.length > 0 ? (
                    product.images.map((image, index) => (
                      <div
                        key={image.id}
                        className="relative flex w-full shrink-0 items-center justify-center"
                        style={{ flex: '0 0 100%', scrollSnapAlign: 'start', scrollSnapStop: 'always' }}
                      >
                        <ZoomImage src={image.url} alt={productImageAlt(product.title, index, product.images.length)}>
                          <Image
                            src={image.url}
                            alt={productImageAlt(product.title, index, product.images.length)}
                            width={1200}
                            height={900}
                            unoptimized
                            priority={index === 0}
                            loading={index === 0 ? 'eager' : 'lazy'}
                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                          />
                        </ZoomImage>
                      </div>
                    ))
                  ) : (
                    <div className="flex min-w-full items-center justify-center">
                      <ArtPiece
                        bg={asArtBg(resolvedAttrs['bg_tone'])}
                        frame={asArtFrame(resolvedAttrs['frame'])}
                        label=""
                        pad={12}
                        aspect="4/3"
                      />
                    </div>
                  )}
                </div>

              </div>
              {imageCount > 1 && (
                <p className="m-0 mt-2 text-center text-[13px] text-[var(--text-muted-strong)] md:hidden">
                  Ảnh {activeImageIndex + 1}/{imageCount} · vuốt ngang để xem thêm
                </p>
              )}
            </div>

            {imageCount > 1 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => scrollToImage(index)}
                    aria-label={`Xem ảnh ${index + 1}`}
                    aria-current={index === activeImageIndex}
                    className={`w-16 shrink-0 rounded-[6px] p-[3px] md:w-20 xl:w-[88px] ${
                      index === activeImageIndex ? 'border-2 border-[var(--accent)]' : 'border border-[var(--border)]'
                    }`}
                  >
                    <ArtPiece
                      bg={asArtBg(resolvedAttrs['bg_tone'])}
                      frame={asArtFrame(resolvedAttrs['frame'])}
                      label=""
                      pad={3}
                      aspect="1/1"
                      imgSrc={image.url}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Buy box */}
          <div className="flex flex-col gap-3 lg:sticky lg:top-[132px] lg:rounded-[10px] lg:border lg:border-[var(--border)] lg:bg-[var(--bg-card)] lg:p-4">
            <div className="relative pr-14">
              <ShareSheet title={product.title} path={sharePath} image={activeImage?.url ?? product.images[0]?.url ?? null} summary={recap} />
              <h1 className="m-0 mb-1 text-[22px] leading-[1.4] font-semibold md:text-[28px]">{product.title}</h1>
              {product.subtitle && <p className="m-0 mb-1 text-[13px] text-[var(--text-secondary)]">{product.subtitle}</p>}
              {product.reviewCount > 0 && (
                <div className="flex items-center gap-2 text-[13px] text-[var(--text-muted-strong)]">
                  <span className="flex gap-0.5 text-[var(--gold)]" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <IconStar key={i} size={14} color={i <= Math.round(product.rating) ? 'currentColor' : 'var(--border)'} />
                    ))}
                  </span>
                  <span>
                    {product.rating.toFixed(1)} · {reviewCountLabel}
                  </span>
                </div>
              )}
            </div>

            {/* Price, with campaign: sale, struck list price, −n%, end date */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  {available ? (
                    <span className="price-num text-[28px] leading-none">{formatVnd(currentPrice)}</span>
                  ) : (
                    <span role="status" className="text-[16px] font-semibold leading-snug text-[var(--accent)]">
                      Tổ hợp này hiện không có. Vui lòng chọn kích thước hoặc tùy chọn khác.
                    </span>
                  )}
                  {campaign && priceView?.percent ? (
                    <>
                      <s className="text-[15px] text-[var(--text-muted-strong)] tabular-nums md:text-[17px]">
                        {formatVnd(basePrice)}
                      </s>
                      <span className="promo-badge inline-flex h-7 items-center rounded-[4px] px-2 font-body text-[14px] font-bold tabular-nums">
                        −{priceView.percent}%
                      </span>
                    </>
                  ) : null}
                </div>
                <div className="md:hidden">{saveButton}</div>
              </div>
              {campaign && endLine && (
                <div className="flex flex-wrap items-center justify-between gap-2 promo-notice rounded-[6px] px-3.5 py-2.5">
                  <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                    {campaign.name} · {PDP_COPY.campaignSaving(formatVnd(basePrice - currentPrice))}
                  </span>
                  <span className={`text-[13px] ${endLine.soon ? 'font-semibold text-[var(--accent)]' : 'text-[var(--text-muted-strong)]'}`}>
                    {endLine.text}
                  </span>
                </div>
              )}
            </div>

            <div className="rounded-[6px] bg-[var(--bg-surface-alt)] px-3.5 py-2.5 text-[13px] leading-[1.5] text-[var(--text-secondary)]">
              {recap}
            </div>

            <OptionRow label={PDP_COPY.sizeLabel} value={selectedSize?.name ?? '—'}>
              {product.sizes.map((size) => {
                const on = size.id === resolvedSizeId
                // Price of this size with the options currently chosen, so it matches the total.
                const sizeList = variantPrice(product, size.code, resolvedAttrs)
                const displayPrice = sizeList === null ? null : variantSale(sizeList, product, campaigns).price
                return (
                  <button
                    key={size.id}
                    type="button"
                    aria-pressed={on}
                    disabled={displayPrice === null}
                    onClick={() => setSizeId(size.id)}
                    className={`${optionClass(on)} disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    <span>{size.name}</span>
                    <span className={`text-[12px] font-normal tabular-nums ${on ? '' : 'text-[var(--text-muted-strong)]'}`}>
                      {displayPrice === null ? 'Không có' : formatVnd(displayPrice)}
                    </span>
                  </button>
                )
              })}
            </OptionRow>

            {product.variantOptions.map((opt) => {
              const value = resolvedAttrs[opt.key]
              const isTone = opt.key === 'bg_tone'
              return (
                <OptionRow key={opt.key} label={opt.label} value={value ? attrLabel(opt.key, value, labelOverrides) : '—'}>
                  {opt.values.map((val) => {
                    const on = value === val
                    if (isTone) {
                      return (
                        <button
                          key={val}
                          type="button"
                          aria-label={`${opt.label}: ${attrLabel(opt.key, val, labelOverrides)}`}
                          aria-pressed={on}
                          onClick={() => setSelectedAttrs((a) => ({ ...a, [opt.key]: val }))}
                          className="grid h-11 w-11 place-items-center rounded-full"
                        >
                          <VariantSwatch tone={val} size={30} active={on} />
                        </button>
                      )
                    }
                    const exact = optionPrice(opt.key, val)
                    return (
                      <button
                        key={val}
                        type="button"
                        aria-pressed={on}
                        disabled={exact === null && !on}
                        onClick={() => setSelectedAttrs((a) => ({ ...a, [opt.key]: val }))}
                        className={`${optionClass(on)} disabled:cursor-not-allowed disabled:opacity-50`}
                      >
                        <span>{attrLabel(opt.key, val, labelOverrides)}</span>
                        <span className={`text-[12px] font-normal tabular-nums ${on ? '' : 'text-[var(--text-muted-strong)]'}`}>
                          {exact === null ? 'Không có' : formatVnd(exact)}
                        </span>
                      </button>
                    )
                  })}
                </OptionRow>
              )
            })}


            {/* Desktop CTA row (md+). Mobile uses the bottom bar below. */}
            <div className="hidden gap-2.5 md:grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_50px]">
              <button
                type="button"
                onClick={addToCart}
                disabled={!available || cartState !== 'idle'}
                aria-busy={cartState === 'adding'}
                className="h-[50px] whitespace-nowrap rounded-[6px] border-[1.5px] border-[var(--accent)] bg-transparent px-3 font-body text-[15px] font-semibold text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {cartState === 'adding' ? 'Đang thêm…' : cartState === 'added' ? 'Đã thêm ✓' : PDP_COPY.addToCart}
              </button>
              <button
                type="button"
                onClick={buyNow}
                disabled={!available || buying}
                aria-busy={buying}
                className="h-[50px] whitespace-nowrap rounded-[6px] bg-[var(--accent)] px-3 font-body text-[15px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {buying ? 'Đang chuyển…' : available ? `${PDP_COPY.buyNow} · ${formatVnd(currentPrice)}` : PDP_COPY.buyNow}
              </button>
              {saveButton}
            </div>

            <ul className="m-0 list-none p-0 text-[13px] leading-[1.6]">
              {PDP_COPY.promises.map((line) => (
                <li key={line}>
                  <span aria-hidden="true" className="mr-1.5 text-[var(--accent)]">✓</span>
                  {line}
                </li>
              ))}
            </ul>

            <div className="flex items-start gap-2 border-t border-[var(--border-soft)] pt-3 text-[14px] leading-[1.6] text-[var(--text-secondary)]">
              <span className="mt-[3px] shrink-0 text-[var(--accent)]" aria-hidden="true">
                <IconPhone size={15} color="currentColor" />
              </span>
              <p className="m-0">
                {PDP_COPY.consult}{' '}
                <a href={HOTLINE_TEL} className="font-semibold text-[var(--accent)]">
                  {formatPhone(HOTLINE)}
                </a>{' '}
                {PDP_COPY.consultOr}{' '}
                <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--accent)]">
                  {PDP_COPY.consultZalo}
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Tabs (left) and spec card (right, lg+) */}
        <div className="mt-6 grid gap-6 md:mt-8 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start">
          <div className="min-w-0">
            <div role="tablist" className="noscroll flex gap-7 overflow-x-auto border-b border-[var(--border)] md:gap-8">
              {TABS.map((tab) => {
                const on = activeTab === tab.id
                const label = tab.id === 'reviews' && product.reviewCount > 0 ? `${tab.label} (${product.reviewCount})` : tab.label
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setActiveTab(tab.id)}
                    className={`-mb-px shrink-0 border-b-2 py-3 font-body text-[15px] whitespace-nowrap md:text-[17px] ${
                      on
                        ? 'border-[var(--accent)] font-semibold text-[var(--accent)]'
                        : 'border-transparent font-medium text-[var(--text-secondary)]'
                    }`}
                  >
                    {label}
                  </button>
                )
              })}
            </div>

            <div role="tabpanel" className="pt-6 md:pt-7">
              {activeTab === 'description' && (
                <div className="flex flex-col gap-7">
                  {seoContent ?? (
                    <p className="m-0 max-w-[640px] text-[15px] leading-[1.75] text-[var(--text-primary)] md:text-[16px]">
                      {product.description}
                    </p>
                  )}
                  {placeRows.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <p className="eyebrow m-0">{PDP_COPY.placeTitle}</p>
                      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                        {placeRows.map((entry) => (
                          <li key={entry} className="flex items-center gap-2.5 text-[15px] text-[var(--text-secondary)]">
                            <span className="h-[5px] w-[5px] shrink-0 rounded-full bg-[var(--bronze)]" />
                            {placeLabels[entry] ?? entry}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'meaning' && (
                <div className="flex flex-col gap-7">
                  <p className="m-0 max-w-[640px] text-[15px] leading-[1.75] text-[var(--text-primary)] md:text-[16px]">
                    {product.meaning}
                  </p>
                  <div className="flex flex-col gap-3">
                    <p className="eyebrow m-0">{PDP_COPY.zodiacTitle}</p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {zodiacRows.map((z) => (
                        <div key={z.id} className="flex items-center gap-3 rounded-[6px] bg-[var(--bg-surface-alt)] px-3 py-2.5">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--accent)] font-body text-[14px] font-bold text-white">
                            {z.name}
                          </span>
                          <div className="min-w-0">
                            <div className="font-body text-[15px] font-semibold text-[var(--text-primary)]">Tuổi {z.name}</div>
                            <div className="text-[13px] text-[var(--text-muted-strong)]">{z.years}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'specs' && (
                <div className="flex flex-col">
                  {specEntries.map(([key, value], idx) => (
                    <div
                      key={`spec-${idx}`}
                      className="grid grid-cols-[120px_minmax(0,1fr)] gap-3 border-b border-[var(--border-soft)] py-3 text-[15px] md:grid-cols-[140px_minmax(0,1fr)]"
                    >
                      <span className="text-[var(--text-muted-strong)]">{specLabels[key] ?? key}</span>
                      <span className="text-[var(--text-primary)]">{value}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="flex flex-col gap-4">
                  {product.reviewCount > 0 && product.rating > 0 && (
                    <div className="flex items-center gap-4 border-b border-[var(--border-soft)] pb-5">
                      <div className="text-center">
                        <div className="font-body text-[36px] leading-none font-bold text-[var(--accent)] tabular-nums">
                          {product.rating.toFixed(1)}
                        </div>
                        <div className="mt-1 text-[13px] text-[var(--text-muted-strong)]">{reviewCountLabel}</div>
                      </div>
                    </div>
                  )}
                  {reviews.length === 0 ? (
                    <p className="m-0 text-[15px] text-[var(--text-muted-strong)]">Chưa có đánh giá nào.</p>
                  ) : (
                    reviews.map((review) => (
                      <article key={review.id} className="border-b border-[var(--border-soft)] py-3">
                        <div className="flex items-baseline justify-between gap-3">
                          <strong className="text-[15px] text-[var(--text-primary)]">{review.reviewerName}</strong>
                          <span className="text-[13px] text-[var(--text-muted-strong)]">{review.date}</span>
                        </div>
                        <div className="my-1 flex gap-0.5 text-[var(--gold)]" aria-label={`${review.rating} sao`}>
                          {Array.from({ length: review.rating }).map((_, index) => (
                            <IconStar key={index} size={12} color="currentColor" />
                          ))}
                        </div>
                        <p className="m-0 text-[15px] leading-[1.6] text-[var(--text-secondary)]">{review.body}</p>
                      </article>
                    ))
                  )}
                  <ReviewForm productId={product.id} />
                </div>
              )}
            </div>
          </div>

          {specEntries.length > 0 && (
            <aside className="hidden rounded-[10px] border border-[var(--border)] bg-[var(--bg-card)] p-4 lg:block">
              <p className="m-0 mb-3 text-[14px] font-semibold text-[var(--bronze)]">{PDP_COPY.specsCardTitle}</p>
              <div className="flex flex-col">
                {specEntries.slice(0, 6).map(([key, value], idx) => (
                  <div
                    key={`side-spec-${idx}`}
                    className="grid grid-cols-[120px_minmax(0,1fr)] gap-3 border-b border-[var(--border-soft)] py-2.5 text-[14px]"
                  >
                    <span className="text-[var(--text-muted-strong)]">{specLabels[key] ?? key}</span>
                    <span className="text-[var(--text-secondary)]">{value}</span>
                  </div>
                ))}
              </div>
            </aside>
          )}
        </div>

        {/* Related products: 4 / 3 / 2 columns */}
        {(relatedLoading || relatedProducts.length > 0) && (
          <section className="mt-6 md:mt-8">
            <SectionTitle
              title={PDP_COPY.relatedTitle}
              action={product.categoryId ? { label: 'Xem tất cả', href: `/categories/${product.categoryId}` } : undefined}
            />
            <div className={PRODUCT_GRID}>
              {relatedLoading
                ? [0, 1, 2, 3].map((i) => <ProductCardSkeleton key={i} />)
                : relatedProducts.map((prod, index) => (
                    <div key={prod.id} className={index === 3 ? 'md:hidden lg:block' : undefined}>
                      <ProductCard product={prod} onOpen={() => router.push(`/products/${prod.id}`)} />
                    </div>
                  ))}
            </div>
          </section>
        )}

      </Container>

      <p role="status" aria-live="polite" className="sr-only">{cartState === 'added' ? 'Đã thêm vào giỏ hàng' : ''}</p>

      <BottomActionBar
        totalLabel={PDP_COPY.subtotal}
        totalValue={available ? formatVnd(currentPrice) : 'Không có'}
        ctaLabel={buying ? 'Đang chuyển…' : PDP_COPY.buyNow}
        onCtaClick={buyNow}
        ctaDisabled={!available || buying}
        ctaBusy={buying}
        extraActions={
          <button
            type="button"
            onClick={addToCart}
            disabled={!available || cartState !== 'idle'}
            aria-busy={cartState === 'adding'}
            className="h-[46px] shrink-0 disabled:opacity-50 rounded-[6px] border-[1.5px] border-[var(--accent)] bg-transparent px-3.5 font-body text-[14px] font-semibold whitespace-nowrap text-[var(--accent)]"
          >
            {cartState === 'adding' ? 'Đang thêm…' : cartState === 'added' ? 'Đã thêm ✓' : PDP_COPY.addToCartShort}
          </button>
        }
      />

      <Footer contactBar={false} />
    </div>
  )
}

export function ProductDetailClient({
  productId,
  initialProduct,
  seoContent,
}: {
  productId: string
  initialProduct: Product
  seoContent?: React.ReactNode
}) {
  return <ProductDetailPageInner productId={productId} initialProduct={initialProduct} seoContent={seoContent} />
}
