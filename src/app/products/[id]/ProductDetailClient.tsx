'use client'

import { BuyBox } from '@/components/product/BuyBox'
import type { CartState } from '@/components/product/BuyBox'
import { ProductCustomerPhotos } from '@/components/product/ProductCustomerPhotos'
import { ProductFaq } from '@/components/product/ProductFaq'
import { ProductGallery } from '@/components/product/ProductGallery'
import { ProductReviews } from '@/components/product/ProductReviews'
import { ProductSpecs, buildSpecGroups } from '@/components/product/ProductSpecs'
import { ProductStoryBlock } from '@/components/product/ProductStory'
import { RelatedProducts } from '@/components/product/RelatedProducts'
import { configLine, optionGroups, sizeGroup, sizeText, valueText } from '@/components/product/product-options'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Container } from '@/components/layout/Container'
import { Footer } from '@/components/layout/Footer'
import { DeskHeader } from '@/components/layout/Header'
import { TopBar } from '@/components/layout/TopBar'
import { BottomActionBar } from '@/components/ui/BottomActionBar'
import { variantSale } from '@/lib/campaign-price'
import { formatVnd } from '@/lib/format'
import { ROOM_SIZES, parseSizeParam } from '@/lib/room-fit'
import { SOCIAL_LINKS } from '@/lib/constants'
import { DEFAULT_PLACE_LABELS, DEFAULT_SPEC_LABELS } from '@/lib/data'
import { PDP_COPY } from '@/lib/content-data'
import { useSaved } from '@/lib/use-stored'
import { flyToCart } from '@/lib/fly-to-cart'
import { pickVariantImage } from '@/lib/image'
import { OPTION_KEY, frameSpec } from '@/lib/pdp-options'
import { pdpFaq } from '@/lib/pdp-faq'
import { PRODUCT_STORY } from '@/lib/product-story'
import { productPath } from '@/lib/product-links'
import { variantPrice } from '@/lib/sku'
import { lineKey, toggleSavedProduct, upsertCartItem } from '@/lib/storage'
import {
  fetchCustomerPhotos,
  fetchProduct,
  fetchProductReviews,
  fetchSettings,
  parseLabelOverrides,
} from '@/lib/storefront-api'
import { SWR_KEYS } from '@/lib/swr-keys'
import type { Product, VariantOption } from '@/lib/types'
import { useCampaigns } from '@/lib/use-campaigns'
import { useRouter } from 'next/navigation'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { galleryImages } from '@/lib/front-photo'
import { galleryPhotos } from '@/lib/gallery-photos'
import { fetchQuickProducts } from '@/lib/product-list'
import { SearchParamsBridge } from '@/components/SearchParamsBridge'
import useSWR from 'swr'

function pickQueryAttrs(options: VariantOption[], params: URLSearchParams): Record<string, string> {
  const out: Record<string, string> = {}
  for (const option of options) {
    const value = params.get(option.key)
    if (value && option.values.includes(value)) out[option.key] = value
  }
  return out
}

function ProductDetailPageInner({
  productId,
  initialProduct,
  seoContent,
  seoName,
  articleHref,
}: {
  productId: string
  initialProduct: Product
  seoContent?: React.ReactNode
  seoName?: string
  articleHref?: string
}) {
  const router = useRouter()
  const { data: campaigns = [] } = useCampaigns()

  const [urlParams, setUrlParams] = useState<URLSearchParams | null>(null)
  const handleUrlParams = useCallback((params: URLSearchParams) => setUrlParams(params), [])

  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string>>({})
  const [sizeId, setSizeId] = useState('')
  // The saved list is read from storage, so the heart always shows what is really saved.
  const savedVariants = useSaved()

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

  const { data: allProducts = [], isLoading: relatedLoading } = useSWR(SWR_KEYS.quickProducts, fetchQuickProducts, { revalidateOnFocus: false })
  const relatedProducts = useMemo(
    () => allProducts.filter((p) => p.id !== product?.id && p.categoryId === product?.categoryId).slice(0, 4),
    [allProducts, product?.id, product?.categoryId]
  )

  const { data: customerPhotos = [] } = useSWR(SWR_KEYS.customerPhotos, fetchCustomerPhotos, { revalidateOnFocus: false })

  const { data: settings = {} } = useSWR(SWR_KEYS.settings, fetchSettings)

  const labelOverrides = useMemo(() => parseLabelOverrides(settings), [settings])
  const placeLabels = useMemo(
    () => ({ ...DEFAULT_PLACE_LABELS, ...labelOverrides.placeLabels }),
    [labelOverrides.placeLabels]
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
  // ?size=127x237 (from the size picker) preselects the size with that code, under the customer's own pick and ?sizeId.
  const paramIndex = parseSizeParam(urlParams?.get('size'))
  const paramSizeId =
    paramIndex !== null ? (product?.sizes.find((size) => size.code === ROOM_SIZES[paramIndex].code)?.id ?? '') : ''
  const resolvedSizeId = sizeId || querySizeId || paramSizeId || (product?.sizes[0]?.id ?? '')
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

  // Failed writes in a row (0 = none). A new failure scrolls the alert into view again.
  const [storageFails, setStorageFails] = useState(0)
  const reportWrite = (ok: boolean) => setStorageFails((n) => (ok ? 0 : n + 1))
  // Counts the customer's successful toggles (save and un-save) to restart the heart motion. Not on load.
  const [saveToggles, setSaveToggles] = useState(0)

  function toggleSave() {
    if (!product) return
    // A failed write leaves the stored list, and so the heart, unchanged.
    const written = toggleSavedProduct(product.id, resolvedAttrs, selectedSize?.id)
    reportWrite(written)
    if (written) setSaveToggles((n) => n + 1)
  }

  // "Đã thêm" and the double-tap lock belong to the exact line that was added (size + options). Choosing
  // something else shows the normal button at once and can be added or bought right away.
  const currentLineKey = product ? lineKey({ productId: product.id, sizeId: selectedSize?.id, selectedAttrs: resolvedAttrs }) : ''
  const [addedKey, setAddedKey] = useState<string | null>(null)
  const cartState: CartState = addedKey !== null && addedKey === currentLineKey ? 'added' : 'idle'
  const [buying, setBuying] = useState(false)
  // Synchronous guard: two clicks in the same frame both see the old state, a ref does not.
  const cartLock = useRef<string | null>(null)
  const addedTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(addedTimer.current), [])

  // Writes first and shows "Đã thêm" only when the write went through.
  function addToCart(): boolean {
    if (!product || !available || cartLock.current === currentLineKey) return false
    const written = upsertCartItem({
      productId: product.id,
      productTitle: product.title,
      sizeId: selectedSize?.id,
      sizeLabel: selectedSize?.name,
      selectedAttrs: resolvedAttrs,
      quantity: 1,
      unitPrice: currentPrice,
      variantImageUrl: (activeImage ?? product.images[0])?.url,
    })
    reportWrite(written)
    if (!written) return false
    cartLock.current = currentLineKey
    setAddedKey(currentLineKey)
    window.clearTimeout(addedTimer.current)
    addedTimer.current = window.setTimeout(() => {
      setAddedKey(null)
      cartLock.current = null
    }, 1600)
    return true
  }

  function buyNow() {
    if (!available || buying) return
    // The lock is held only right after this exact line was added, so it is already in the cart.
    if (cartLock.current !== currentLineKey && !addToCart()) return
    setBuying(true)
    router.push('/cart')
  }

  if (!product) {
    return (
      <div className="paper dd-page flex min-h-screen items-center justify-center" style={{ backgroundColor: 'var(--bg-page)' }}>
        <div className="text-body text-[var(--text-muted-strong)]">Không tìm thấy sản phẩm</div>
      </div>
    )
  }

  const story = PRODUCT_STORY[product.id]
  const roomSize = ROOM_SIZES.find((s) => s.code === selectedSize?.code)
  const cameraHref = roomSize ? `/preview?painting=${product.id}&size=${roomSize.param}` : null
  const sharePath = productPath(product.id, { sizeId: selectedSize?.id, attrs: resolvedAttrs })
  const recap = [
    ...product.variantOptions.map((o) => `${o.label} ${resolvedAttrs[o.key] ?? '—'}`),
    selectedSize?.name,
  ]
    .filter(Boolean)
    .join(' · ')
  const hasGrade = product.variantOptions.some((o) => o.key === OPTION_KEY.grade)

  // Price with the campaign applied, for any size and options; null = not sold.
  const priceAt = (code: string | null | undefined, attrs: Record<string, string>): number | null => {
    const list = variantPrice(product, code, attrs)
    return list === null ? null : variantSale(list, product, campaigns).price
  }
  const groupInputs = {
    product,
    priceAt,
    sizeId: resolvedSizeId,
    attrs: resolvedAttrs,
    overrides: labelOverrides,
    onSize: setSizeId,
    onAttr: (key: string, value: string) => setSelectedAttrs((a) => ({ ...a, [key]: value })),
  }
  const groups = [...(product.sizes.length > 0 ? [sizeGroup(groupInputs)] : []), ...optionGroups(groupInputs)]

  // Specs: the three painting tables for products sold in the painting sizes; any other product shows its CMS specs.
  const isPainting = product.sizes.some((s) => ROOM_SIZES.some((r) => r.code === s.code))
  const specLabels = { ...DEFAULT_SPEC_LABELS, ...labelOverrides.specLabels }
  const COVERED_SPECS = ['material', 'technique', 'origin', 'warranty', 'size']
  const cmsExtra = Object.entries(product.specs)
    .filter(([key, value]) => value && !COVERED_SPECS.includes(key))
    .map(([key, value]) => ({ key, label: specLabels[key] ?? key, value }))
  const copper = resolvedAttrs[OPTION_KEY.copper]
  const frame = resolvedAttrs[OPTION_KEY.frame]
  const grade = resolvedAttrs[OPTION_KEY.grade]
  const specGroups = isPainting
    ? buildSpecGroups({
        sizeCode: selectedSize?.code,
        sizeText: sizeText(selectedSize),
        material: copper ? `Tấm ${valueText(OPTION_KEY.copper, copper, labelOverrides).toLocaleLowerCase('vi')}` : null,
        frame: frame ? frameSpec(frame) : null,
        grade: hasGrade && grade ? valueText(OPTION_KEY.grade, grade, labelOverrides) : null,
        suits: story?.suits ?? null,
        extra: cmsExtra,
      })
    : null
  const cmsSpecs = Object.entries(product.specs).filter(([, value]) => value)

  const description = (
    <ProductStoryBlock
      title={product.title}
      story={story}
      description={product.description}
      meaning={product.meaning}
      places={product.purpose.place.map((p) => placeLabels[p] ?? p)}
      articleHref={articleHref}
      seoContent={seoContent}
      seoName={seoName}
    />
  )
  const specs = specGroups ? (
    <ProductSpecs groups={specGroups} />
  ) : cmsSpecs.length > 0 ? (
    <ProductSpecs
      groups={[
        {
          id: 'painting',
          title: PDP_COPY.specsCardTitle,
          rows: cmsSpecs.map(([key, value]) => ({ id: key, label: specLabels[key] ?? key, value })),
        },
      ]}
    />
  ) : null

  return (
    <div className="paper dd-page pb-[calc(69px+env(safe-area-inset-bottom,0px))] lg:pb-0" style={{ backgroundColor: 'var(--bg-page)', minHeight: '100vh' }}>
      <Suspense fallback={null}>
        <SearchParamsBridge onParams={handleUrlParams} />
      </Suspense>

      <DeskHeader />
      <TopBar onOpenSaved={() => router.push('/saved')} savedCount={savedVariants.length} />
      <Breadcrumbs
        items={[
          { label: 'Trang chủ', href: '/' },
          { label: 'Tất cả sản phẩm', href: '/products' },
          { label: product.title },
        ]}
      />

      <Container className="pt-1">
        {/* lg+: photos, description and specs on the left, buy box sticks on the right. Below lg: photos, buy box, description, specs. */}
        <div className="grid grid-cols-1 gap-3 md:gap-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-x-10 lg:gap-y-12">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <ProductGallery title={product.title} images={galleryPhotos(product.id, galleryImages(product.images, selectedSize?.code))} attrs={resolvedAttrs} cameraHref={cameraHref} />
          </div>
          <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <BuyBox
              product={product}
              shortLine={story?.short ?? product.subtitle}
              groups={groups}
              config={configLine(selectedSize, product.variantOptions, resolvedAttrs, labelOverrides)}
              available={available}
              basePrice={basePrice}
              currentPrice={currentPrice}
              percent={priceView?.percent ?? undefined}
              campaign={campaign}
              share={{ path: sharePath, image: activeImage?.url ?? product.images[0]?.url ?? null, summary: recap }}
              isSaved={isSaved}
              saveToggles={saveToggles}
              storageFailures={storageFails}
              onToggleSave={toggleSave}
              cartState={cartState}
              buying={buying}
              onAddToCart={(button) => {
                if (addToCart()) flyToCart(button)
              }}
              onBuyNow={buyNow}
            />
          </div>
          <div className="grid min-w-0 grid-cols-1 gap-6 md:gap-8 lg:col-start-1 lg:row-start-2 lg:gap-12">
            {description}
            {specs}
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:mt-10 md:gap-10 lg:mt-12 lg:gap-12">
          <ProductFaq items={pdpFaq(hasGrade)} />
          <ProductCustomerPhotos photos={customerPhotos} productId={productId} />
          <RelatedProducts products={relatedProducts} loading={relatedLoading} />
          <ProductReviews product={product} reviews={reviews} />
        </div>
      </Container>

      <p role="status" aria-live="polite" className="sr-only">{cartState === 'added' ? 'Đã thêm vào giỏ hàng' : ''}</p>

      <BottomActionBar
        large
        hideFrom="lg"
        totalLabel={selectedSize ? `${sizeText(selectedSize)} cm` : PDP_COPY.subtotal}
        totalValue={available ? formatVnd(currentPrice) : 'Không có'}
        ctaLabel={buying ? 'Đang chuyển…' : PDP_COPY.buyNow}
        onCtaClick={buyNow}
        ctaDisabled={!available || buying}
        ctaBusy={buying}
        trailingActions={
          <a
            href={SOCIAL_LINKS.zalo}
            target="_blank"
            rel="noopener noreferrer"
            className="press press-wide flex h-12 shrink-0 items-center justify-center rounded-[6px] bg-[var(--brand-zalo)] px-4 font-body text-body font-semibold text-white no-underline"
          >
            Zalo
          </a>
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
  seoName,
  articleHref,
}: {
  productId: string
  initialProduct: Product
  seoContent?: React.ReactNode
  seoName?: string
  articleHref?: string
}) {
  return (
    <ProductDetailPageInner productId={productId} initialProduct={initialProduct} seoContent={seoContent} seoName={seoName} articleHref={articleHref} />
  )
}
