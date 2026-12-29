'use client'

import Link from 'next/link'
import { Suspense, useCallback, useMemo, useState } from 'react'
import useSWR from 'swr'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Container } from '@/components/layout/Container'
import { Footer } from '@/components/layout/Footer'
import { DeskHeader } from '@/components/layout/Header'
import { PageHead } from '@/components/layout/PageHead'
import { TopBar } from '@/components/layout/TopBar'
import { CardSkeletonGrid, Contacts, PANEL_ACTIONS, StatePanel } from '@/components/listing/StatePanel'
import { ProductFaq } from '@/components/product/ProductFaq'
import { SearchParamsBridge } from '@/components/SearchParamsBridge'
import { PRODUCT_GRID, ProductCard } from '@/components/ui/ProductCard'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { LISTING_COPY } from '@/lib/content-data'
import { BUY_FAQ } from '@/lib/faq-common'
import { resolveProductSale } from '@/lib/campaign-price'
import { isOakGoldDefault, priceAtSize } from '@/lib/listing-price'
import { OCCASIONS, inOccasion } from '@/lib/listing-occasions'
import { listingSearch, parseListingParams } from '@/lib/listing-params'
import { ROOM_SIZES } from '@/lib/room-fit'
import { matchesAny, productSearchFields } from '@/lib/search-text'
import { fetchCategories, loadProducts } from '@/lib/storefront-api'
import { emptyCells } from '@/lib/seasonal'
import { SWR_KEYS } from '@/lib/swr-keys'
import { useCampaigns } from '@/lib/use-campaigns'
import type { Category, Product } from '@/lib/types'

const PAGE_SIZE = 11
const SEARCH_SUGGESTIONS = ['Cội Nguồn', 'Mã Đáo', 'Ngọc Đường', 'Thuận Buồm', 'Vinh Quy']
const GAP_TOP = 'mt-7 md:mt-12 lg:mt-8'

function chipClass(on: boolean) {
  return `inline-flex min-h-11 h-11 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border px-4 text-body font-semibold ${
    on
      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent,#fffdf7)]'
      : 'border-[var(--border-control)] bg-[var(--bg-card)] text-[var(--text-primary)]'
  }`
}

function SelectBox({
  value,
  onChange,
  children,
  className = '',
}: {
  value: number
  onChange: (v: number) => void
  children: React.ReactNode
  className?: string
}) {
  return (
    <span className={`relative inline-flex ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-11 w-full min-w-0 md:h-12 cursor-pointer appearance-none truncate rounded-[6px] border border-[var(--border-control)] bg-[var(--bg-card)] pr-10 pl-3.5 text-body text-[var(--text-primary)]"
      >
        {children}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        width="16"
        height="16"
        className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[var(--accent)]"
      >
        <path d="M4 7l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

const sizeOptions = (
  <>
    <option value={-1}>Tất cả</option>
    {ROOM_SIZES.map((s, i) => (
      <option key={s.code} value={i}>
        {s.label} cm
      </option>
    ))}
  </>
)

// Literal class names so Tailwind sees them. Index = empty cells in the last row: 2 columns, 3 from md, 4 from lg (PRODUCT_GRID).
const TILE_2 = ['hidden', 'flex']
const TILE_3 = ['md:hidden', 'md:flex md:col-span-1', 'md:flex md:col-span-2']
const TILE_4 = ['lg:hidden', 'lg:flex lg:col-span-1', 'lg:flex lg:col-span-2', 'lg:flex lg:col-span-3']

/** Link to the size picker. In the grid it fills the empty cells of the last row; where that row is full the row version shows. */
function SizeGuideTile({ count }: { count: number }) {
  return (
    <Link
      href="/#size-picker"
      data-size-guide="tile"
      className={`dd-card min-w-0 flex-col justify-center gap-3 border-[var(--border-gold)] p-3 md:p-5 ${TILE_2[emptyCells(count, 2)]} ${TILE_3[emptyCells(count, 3)]} ${TILE_4[emptyCells(count, 4)]}`}
    >
      <b className="font-heading text-[16px] leading-[1.35] font-semibold md:text-[20px]">Chọn kích thước theo tường</b>
      <span className="font-semibold whitespace-nowrap text-[var(--accent)] underline">Xem gợi ý →</span>
    </Link>
  )
}

function SizeGuideRow({ count }: { count: number }) {
  const at = (cols: number, on: string, off: string) => (emptyCells(count, cols) === 0 ? on : off)
  return (
    <Container className={`${GAP_TOP} ${at(2, 'block', 'hidden')} ${at(3, 'md:block', 'md:hidden')} ${at(4, 'lg:block', 'lg:hidden')}`}>
      <Link
        href="/#size-picker"
        data-size-guide="row"
        className="dd-card flex min-h-12 items-center md:min-h-16 justify-between gap-3 border-[var(--border-gold)] px-3 py-2 text-body md:py-3 leading-6 md:px-5"
      >
        <b>Chọn kích thước theo tường</b>
        <span className="whitespace-nowrap font-semibold text-[var(--accent)] underline">Xem gợi ý →</span>
      </Link>
    </Container>
  )
}

/** Cards of other products: 4 on phone (2 columns), 3 on tablet, 4 on desktop. */
function MoreGrid({ products }: { products: Product[] }) {
  return (
    <div className={PRODUCT_GRID}>
      {products.slice(0, 4).map((p, i) => (
        <div key={p.id} className={i === 3 ? 'md:max-lg:hidden' : undefined}>
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  )
}

interface ListingViewProps {
  initialProducts: Product[]
  initialCategories: Category[]
  /** Set on /categories/[id]. */
  categoryId?: string
}

export function ListingView({ initialProducts, initialCategories, categoryId }: ListingViewProps) {
  const [urlParams, setUrlParams] = useState<URLSearchParams | null>(null)
  const handleUrlParams = useCallback((params: URLSearchParams) => setUrlParams(params), [])
  const campaignId = urlParams?.get('campaign') ?? undefined
  const searching = !!urlParams?.has('q')
  const qParam = urlParams?.get('q')?.trim() ?? ''

  // Occasion and size start from ?occasion= and ?size=; a choice overrides them and is written back with replaceState.
  const fromUrl = parseListingParams(urlParams)
  const [picked, setPicked] = useState<{ occasion?: number; size?: number | null }>({})
  const occasion = picked.occasion ?? fromUrl.occasion
  const size = picked.size !== undefined ? picked.size : fromUrl.size
  const activeCategoryId = categoryId ?? urlParams?.get('category') ?? 'all'
  const [expanded, setExpanded] = useState({ key: '', count: PAGE_SIZE })

  function choose(next: { occasion?: number; size?: number | null }) {
    const o = next.occasion ?? occasion
    const s = next.size !== undefined ? next.size : size
    setPicked((prev) => ({ ...prev, ...next }))
    const search = listingSearch(window.location.search, o, s)
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`)
  }

  const {
    data: productsData,
    error,
    mutate,
  } = useSWR(SWR_KEYS.products, () => loadProducts({ limit: 100 }), {
    fallbackData: initialProducts,
  })
  const all = useMemo(() => productsData ?? [], [productsData])
  const failed = !!error && !productsData
  const { data: categories = [] } = useSWR(SWR_KEYS.categories, fetchCategories, {
    fallbackData: initialCategories,
  })

  const scoped = useMemo(() => {
    let ps = activeCategoryId === 'all' ? all : all.filter((p) => p.categoryId === activeCategoryId)
    if (searching) ps = qParam ? ps.filter((p) => matchesAny(productSearchFields(p), qParam)) : []
    return ps
  }, [all, activeCategoryId, searching, qParam])

  const filtered = useMemo(
    () => (searching ? scoped : scoped.filter((p) => inOccasion(p, OCCASIONS[occasion]))),
    [scoped, occasion, searching]
  )
  const rest = useMemo(() => all.filter((p) => !filtered.includes(p)), [all, filtered])

  const filterKey = JSON.stringify([activeCategoryId, occasion, qParam])
  const count = expanded.key === filterKey ? expanded.count : PAGE_SIZE
  const visible = filtered.slice(0, count)

  // What the prices on the cards cover. True only when every card that shows such a price is "khung gỗ sồi, đồng vàng".
  // Without a size the cards show a range; a card on sale shows one price instead, so the line is then left out.
  const { data: campaigns = [] } = useCampaigns()
  const priceNote = useMemo(() => {
    if (size === null)
      return visible.length > 0 && visible.every((p) => isOakGoldDefault(p.defaultVariant) && !resolveProductSale(p, campaigns))
        ? 'Giá theo kích thước, khung gỗ sồi, đồng vàng.'
        : null
    const priced = visible.filter((p) => priceAtSize(p.skus, p.defaultVariant, ROOM_SIZES[size].code) !== null)
    return priced.length > 0 && priced.every((p) => isOakGoldDefault(p.defaultVariant))
      ? `Giá ${ROOM_SIZES[size].label.replace('x', '×')} cm, khung gỗ sồi, đồng vàng.`
      : null
  }, [visible, size, campaigns])

  const category = categories.find((c) => c.id === categoryId)
  const title = searching
    ? 'Kết quả tìm kiếm'
    : campaignId
      ? campaignId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
      : categoryId
        ? (category?.name ?? 'Danh mục')
        : 'Tranh đồng'
  const noMatch = searching && !!productsData && filtered.length === 0
  const guide = !searching ? OCCASIONS[occasion].guide : undefined

  const countLabel = (
    <b aria-live="polite" className="text-body lg:ml-auto">
      {filtered.length} mẫu
    </b>
  )

  return (
    <div className="paper dd-page flex min-h-screen flex-col bg-[var(--bg-page)]">
      <Suspense fallback={null}>
        <SearchParamsBridge onParams={handleUrlParams} />
      </Suspense>
      <DeskHeader />
      <TopBar />
      <Breadcrumbs
        items={[
          { label: 'Trang chủ', href: '/' },
          ...(categoryId ? [{ label: 'Danh mục', href: '/categories' }] : []),
          { label: searching ? 'Tìm kiếm' : categoryId ? title : 'Tất cả sản phẩm' },
        ]}
      />
      <PageHead
        title={title}
        intro={
          searching && qParam && !noMatch ? (
            <>
              Từ khoá “{qParam}”.{' '}
              <Link href="/products" className="dd-link text-[var(--accent)] underline" onClick={() => setUrlParams(null)}>
                Xoá tìm kiếm
              </Link>
            </>
          ) : undefined
        }
      />

      {noMatch ? (
        <>
          <Container>
            <StatePanel
              title={qParam ? `Không tìm thấy “${qParam}”` : 'Bạn đang tìm tranh nào?'}
              text={
                qParam
                  ? '0 kết quả. Thử tên tranh ngắn hơn, hoặc chọn một từ khoá bên dưới.'
                  : 'Chọn một từ khoá bên dưới hoặc gõ tên tranh vào ô tìm.'
              }
            >
              <div className={PANEL_ACTIONS}>
                {SEARCH_SUGGESTIONS.map((s) => (
                  <Link key={s} href={`/products?q=${encodeURIComponent(s)}`} className={chipClass(false)}>
                    {s}
                  </Link>
                ))}
              </div>
              <div className={PANEL_ACTIONS}>
                {qParam ? (
                  <Link href="/products" className="dd-btn" onClick={() => setUrlParams(null)}>
                    Xoá tìm kiếm
                  </Link>
                ) : null}
                <Link href="/products" className="dd-btn dd-btn-solid" onClick={() => setUrlParams(null)}>
                  Xem tất cả sản phẩm
                </Link>
              </div>
            </StatePanel>
          </Container>
          <Container className={GAP_TOP}>
            <SectionTitle title="Tranh đồng" />
            <MoreGrid products={all} />
          </Container>
        </>
      ) : (
        <>
          <Container>
            {/* phone: two labelled selects side by side, then the count */}
            <div className="mb-3 md:hidden">
              <div className={`grid gap-3 ${searching ? 'grid-cols-1' : 'grid-cols-2'}`}>
                {!searching && (
                  <label className="grid gap-0.5 text-[14px] leading-5 text-[var(--text-muted-strong)]">
                    Dịp tặng
                    <SelectBox value={occasion} onChange={(v) => choose({ occasion: v })}>
                      {OCCASIONS.map((o, i) => (
                        <option key={o.id} value={i}>
                          {o.label}
                        </option>
                      ))}
                    </SelectBox>
                  </label>
                )}
                <label className="grid gap-0.5 text-[14px] leading-5 text-[var(--text-muted-strong)]">
                  Kích thước
                  <SelectBox value={size ?? -1} onChange={(v) => choose({ size: v < 0 ? null : v })}>
                    {sizeOptions}
                  </SelectBox>
                </label>
              </div>
              <b aria-live="polite" className="mt-2.5 block text-[14px] leading-5">
                {filtered.length} mẫu
              </b>
            </div>
            {/* tablet and desktop: chips left, count and size select right */}
            <div className="mb-3 hidden flex-wrap items-center justify-between gap-2 md:flex">
              {!searching && (
                <div role="group" aria-label="Dịp tặng" className="flex flex-wrap gap-2">
                  {OCCASIONS.map((o, i) => (
                    <button
                      key={o.id}
                      type="button"
                      aria-pressed={occasion === i}
                      onClick={() => choose({ occasion: i })}
                      className={chipClass(occasion === i)}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex flex-1 shrink-0 items-center justify-between gap-4">
                {countLabel}
                <label className="flex items-center gap-2 whitespace-nowrap text-body text-[var(--text-muted-strong)]">
                  Kích thước
                  <SelectBox value={size ?? -1} onChange={(v) => choose({ size: v < 0 ? null : v })}>
                    {sizeOptions}
                  </SelectBox>
                </label>
              </div>
            </div>

            {priceNote ? (
              <p data-price-note="" className="m-0 -mt-2 mb-2.5 text-[14px] leading-5 text-[var(--text-secondary)] md:-mt-1">{priceNote}</p>
            ) : null}

            {guide ? (
              <p className="m-0 mb-2 text-body text-[var(--text-secondary)]">
                Đọc thêm:{' '}
                <Link href={guide.href} className="dd-link font-semibold text-[var(--accent)] underline">
                  {guide.title}
                </Link>
              </p>
            ) : null}

            {!productsData && !failed ? (
              <CardSkeletonGrid />
            ) : failed ? (
              <StatePanel tone="error" title="Không tải được trang" text="Lỗi kết nối. Vui lòng thử lại.">
                <div className={PANEL_ACTIONS}>
                  <button type="button" onClick={() => mutate()} className="dd-btn">
                    Thử lại
                  </button>
                </div>
                <Contacts />
              </StatePanel>
            ) : filtered.length === 0 ? (
              all.length === 0 || scoped.length === 0 ? (
                <StatePanel title="Chưa có sản phẩm" text="Chọn mục khác hoặc nhắn Zalo.">
                  <div className={PANEL_ACTIONS}>
                    <Link href="/products" className="dd-btn dd-btn-solid">
                      Xem tất cả sản phẩm
                    </Link>
                    <Contacts />
                  </div>
                </StatePanel>
              ) : (
                <div className="dd-card flex flex-wrap items-center justify-between gap-3 p-4">
                  <span className="text-body">Chưa có mẫu cho dịp này.</span>
                  <button type="button" onClick={() => choose({ occasion: 0 })} className="dd-btn">
                    Xem tất cả tranh
                  </button>
                </div>
              )
            ) : (
              <>
                <div className={PRODUCT_GRID}>
                  {visible.map((p) => (
                    <ProductCard key={p.id} product={p} sizeIndex={size} />
                  ))}
                  {!searching && <SizeGuideTile count={visible.length} />}
                </div>
                {visible.length < filtered.length && (
                  <div className="mt-4 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setExpanded({ key: filterKey, count: count + PAGE_SIZE })}
                      className="dd-btn min-w-[240px]"
                    >
                      {LISTING_COPY.moreButton}
                    </button>
                  </div>
                )}
              </>
            )}
          </Container>

          {searching ? (
            rest.length > 0 && (
              <Container className={GAP_TOP}>
                <SectionTitle title="Sản phẩm khác" action={{ label: 'Xem tất cả', href: '/products' }} />
                <MoreGrid products={rest} />
              </Container>
            )
          ) : (
            <>
              <SizeGuideRow count={failed ? 0 : visible.length} />
              <Container className={GAP_TOP}>
                <ProductFaq items={BUY_FAQ} />
              </Container>
            </>
          )}
        </>
      )}

      <div className="flex-1" />
      <Footer />
    </div>
  )
}
