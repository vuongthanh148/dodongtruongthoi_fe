'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Suspense, useCallback, useMemo, useState } from 'react'
import useSWR from 'swr'
import { IconClose, IconFilter } from '@/components/icons'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Container } from '@/components/layout/Container'
import { Footer } from '@/components/layout/Footer'
import { DeskHeader } from '@/components/layout/Header'
import { PageHead } from '@/components/layout/PageHead'
import { TopBar } from '@/components/layout/TopBar'
import { SearchParamsBridge } from '@/components/SearchParamsBridge'
import { TrustStrip } from '@/components/sections/TrustStrip'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { ProductCard, ProductCardSkeleton } from '@/components/ui/ProductCard'
import { QuickPickTile } from '@/components/ui/QuickPickTile'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { VariantSwatch } from '@/components/ui/VariantSwatch'
import { BG_TONES } from '@/lib/data'
import { FAQ_ITEMS, LISTING_CHIP_COPY, LISTING_COPY } from '@/lib/content-data'
import { HOTLINE_TEL, SOCIAL_LINKS } from '@/lib/constants'
import { fetchCategories, loadProducts } from '@/lib/storefront-api'
import { SWR_KEYS } from '@/lib/swr-keys'
import type { Category, Product } from '@/lib/types'

const PAGE_SIZE = 11
const SEARCH_SUGGESTIONS = ['Cội Nguồn', 'Mã Đáo', 'Chim Công', 'Thuận Buồm', 'Vinh Quy']
const GRID = 'grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3 lg:grid-cols-4 lg:gap-4'

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'name' | 'rating-desc'
type PriceRange = 'all' | 'upto-10m' | 'over-10m'

const SORTS: [Sort, string][] = [
  ['featured', 'Mặc định'],
  ['price-asc', 'Giá thấp đến cao'],
  ['price-desc', 'Giá cao đến thấp'],
  ['name', 'Tên A–Z'],
  ['rating-desc', 'Đánh giá cao nhất'],
]
const PRICES: [PriceRange, string][] = [
  ['all', 'Mọi giá'],
  ['upto-10m', 'Đến 10 triệu'],
  ['over-10m', 'Trên 10 triệu'],
]

function chipClass(on: boolean) {
  return `inline-flex min-h-11 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border px-4 text-[13px] font-semibold ${
    on
      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent,#fffdf7)]'
      : 'border-[var(--border-control)] bg-[var(--bg-card)] text-[var(--text-primary)]'
  }`
}

const SELECT =
  'h-11 w-full min-w-0 rounded-[6px] border border-[var(--border-control)] bg-[var(--bg-card)] px-2 text-[13px] text-[var(--text-primary)] md:w-auto'

// The price printed on the card; filtering and sorting use the same figure.
const priceOf = (product: Product) => product.discountPrice ?? product.price

interface ListingViewProps {
  initialProducts: Product[]
  initialCategories: Category[]
  /** Set on /categories/[id]. */
  categoryId?: string
}

export function ListingView({ initialProducts, initialCategories, categoryId }: ListingViewProps) {
  const router = useRouter()
  const [urlParams, setUrlParams] = useState<URLSearchParams | null>(null)
  const handleUrlParams = useCallback((params: URLSearchParams) => setUrlParams(params), [])
  const campaignId = urlParams?.get('campaign') ?? undefined
  const qParam = urlParams?.get('q')?.trim() || undefined

  const [picked, setPicked] = useState<string | null>(null)
  const activeCategoryId = categoryId ?? picked ?? urlParams?.get('category') ?? 'all'

  const [sort, setSort] = useState<Sort>('featured')
  const [price, setPrice] = useState<PriceRange>('all')
  const [size, setSize] = useState<string | null>(null)
  const [tone, setTone] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [expanded, setExpanded] = useState({ key: '', count: PAGE_SIZE })

  const { data: productsData, error, mutate } = useSWR(SWR_KEYS.products, () => loadProducts({ limit: 100 }), {
    fallbackData: initialProducts,
  })
  const all = useMemo(() => productsData ?? [], [productsData])
  const failed = !!error && !productsData
  const { data: categories = [] } = useSWR(SWR_KEYS.categories, fetchCategories, { fallbackData: initialCategories })

  const scoped = useMemo(() => {
    let ps = activeCategoryId === 'all' ? all : all.filter((p) => p.categoryId === activeCategoryId)
    if (qParam) {
      const q = qParam.toLocaleLowerCase('vi')
      ps = ps.filter((p) => p.title.toLocaleLowerCase('vi').includes(q) || p.subtitle?.toLocaleLowerCase('vi').includes(q))
    }
    return ps
  }, [all, activeCategoryId, qParam])

  const sizeOptions = useMemo(() => {
    const byCode = new Map<string, string>()
    for (const p of scoped) for (const s of p.sizes) if (!byCode.has(s.code)) byCode.set(s.code, s.name)
    return Array.from(byCode, ([code, name]) => ({ code, name }))
  }, [scoped])

  const filtered = useMemo(() => {
    const list = scoped.filter((p) => {
      const value = priceOf(p)
      if (price === 'upto-10m' && value > 10_000_000) return false
      if (price === 'over-10m' && value <= 10_000_000) return false
      if (size && !p.sizes.some((s) => s.code === size)) return false
      return !tone || p.defaultVariant['bg_tone'] === tone
    })
    if (sort === 'price-asc') list.sort((a, b) => priceOf(a) - priceOf(b))
    if (sort === 'price-desc') list.sort((a, b) => priceOf(b) - priceOf(a))
    if (sort === 'name') list.sort((a, b) => a.title.localeCompare(b.title, 'vi'))
    if (sort === 'rating-desc') list.sort((a, b) => b.rating - a.rating)
    return list
  }, [scoped, price, size, tone, sort])

  const filterKey = JSON.stringify([activeCategoryId, sort, price, size, tone, qParam])
  const count = expanded.key === filterKey ? expanded.count : PAGE_SIZE
  const visible = filtered.slice(0, count)
  const activeFilters = [price !== 'all', size !== null, tone !== null].filter(Boolean).length

  const category = categories.find((c) => c.id === categoryId)
  const title = qParam
    ? 'Kết quả tìm kiếm'
    : campaignId
      ? campaignId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
      : categoryId
        ? (category?.name ?? 'Danh mục')
        : 'Tranh đồng'
  const noMatch = !!qParam && !!productsData && scoped.length === 0

  function clearFilters() {
    setPrice('all')
    setSize(null)
    setTone(null)
    if (!categoryId) setPicked('all')
  }

  function chooseCategory(id: string) {
    if (categoryId) router.push(id === 'all' ? '/products' : `/categories/${id}`)
    else setPicked(id)
  }

  const chips =
    categories.length > 1 ? (
      <div className="flex flex-wrap gap-2">
        {[{ id: 'all', name: 'Tất cả' }, ...categories].map((c) => (
          <button key={c.id} type="button" aria-pressed={activeCategoryId === c.id} onClick={() => chooseCategory(c.id)} className={chipClass(activeCategoryId === c.id)}>
            {c.name}
          </button>
        ))}
      </div>
    ) : null

  const sizeSelect = (
    <label className="flex flex-col gap-1 text-[13px] text-[var(--text-muted-strong)] md:flex-row md:items-center md:gap-2">
      Khổ tranh
      <select value={size ?? ''} onChange={(e) => setSize(e.target.value || null)} className={SELECT}>
        <option value="">Mọi khổ</option>
        {sizeOptions.map((s) => (
          <option key={s.code} value={s.code}>
            {s.name}
          </option>
        ))}
      </select>
    </label>
  )
  const priceSelect = (
    <label className="flex flex-col gap-1 text-[13px] text-[var(--text-muted-strong)] md:flex-row md:items-center md:gap-2">
      Khoảng giá
      <select value={price} onChange={(e) => setPrice(e.target.value as PriceRange)} className={SELECT}>
        {PRICES.map(([v, label]) => (
          <option key={v} value={v}>
            {label}
          </option>
        ))}
      </select>
    </label>
  )
  const toneSwatches = (
    <div role="group" aria-label="Màu nền" className="flex flex-wrap items-center gap-1">
      <span className="mr-1 text-[13px] text-[var(--text-muted-strong)]">Màu nền</span>
      {BG_TONES.map((t) => (
        <button
          key={t.id}
          type="button"
          aria-pressed={tone === t.id}
          aria-label={LISTING_CHIP_COPY.tones[t.id] ?? t.id}
          onClick={() => setTone(tone === t.id ? null : t.id)}
          className="grid h-11 w-11 cursor-pointer place-items-center rounded-full"
        >
          <VariantSwatch tone={t.id} size={24} active={tone === t.id} />
        </button>
      ))}
    </div>
  )
  const sortSelect = (
    <select aria-label="Sắp xếp" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={SELECT}>
      {SORTS.map(([v, label]) => (
        <option key={v} value={v}>
          {label}
        </option>
      ))}
    </select>
  )

  return (
    <div className="paper flex min-h-screen flex-col bg-[var(--bg-page)]">
      <Suspense fallback={null}>
        <SearchParamsBridge onParams={handleUrlParams} />
      </Suspense>
      <DeskHeader />
      <TopBar />
      <Breadcrumbs
        items={[
          { label: 'Trang chủ', href: '/' },
          ...(categoryId ? [{ label: 'Danh mục', href: '/categories' }] : []),
          { label: qParam ? 'Tìm kiếm' : categoryId ? title : 'Tất cả sản phẩm' },
        ]}
      />
      <PageHead
        title={title}
        intro={
          qParam ? (
            <>
              Từ khoá “{qParam}”.{' '}
              <Link href="/products" className="dd-link text-[var(--accent)] underline" onClick={() => setUrlParams(null)}>
                Xoá tìm kiếm
              </Link>
            </>
          ) : (
            'Giá đổi theo khổ, khung gỗ và loại đồng.'
          )
        }
      />

      {noMatch ? (
        <>
          <Container>
            <div className="dd-card flex flex-col items-center gap-3 px-4 py-8 text-center">
              <h2 className="m-0 text-[22px] font-semibold leading-snug">Không tìm thấy “{qParam}”</h2>
              <p className="m-0 max-w-[480px] text-[14px] text-[var(--text-secondary)]">0 kết quả. Thử tên tranh ngắn hơn, hoặc chọn một từ khoá bên dưới.</p>
              <div className="flex flex-wrap justify-center gap-2">
                {SEARCH_SUGGESTIONS.map((s) => (
                  <Link key={s} href={`/products?q=${encodeURIComponent(s)}`} className={chipClass(false)}>
                    {s}
                  </Link>
                ))}
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <Link href="/products" className="dd-btn dd-btn-solid" onClick={() => setUrlParams(null)}>
                  Xem tất cả sản phẩm
                </Link>
                <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" className="dd-btn">
                  Nhắn Zalo
                </a>
              </div>
            </div>
          </Container>
          {all.length > 0 && (
            <Container className="mt-6 md:mt-8">
              <SectionTitle title="Tranh đồng" />
              <div className={GRID}>
                {all.slice(0, 4).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </Container>
          )}
        </>
      ) : (
        <>
          {/* Phone: filter and sort bar */}
          <div className="grid grid-cols-2 gap-2 border-y border-[var(--border)] px-3 py-2 md:hidden">
            <button type="button" onClick={() => setSheetOpen(true)} className="dd-btn bg-[var(--bg-card)]">
              <IconFilter size={14} />
              Bộ lọc{activeFilters ? ` (${activeFilters})` : ''}
            </button>
            {sortSelect}
          </div>

          <Container className="mt-2 md:mt-0">
            {chips && <div className="mb-2">{chips}</div>}
            <div className="mb-3 hidden flex-wrap items-center justify-between gap-3 md:flex">
              <div className="flex flex-wrap items-center gap-4">
                <b className="text-[14px]">{filtered.length} mẫu</b>
                {sizeSelect}
                {priceSelect}
                {toneSwatches}
              </div>
              {sortSelect}
            </div>
            <div className="mb-2 flex items-center justify-between gap-3 md:hidden">
              <span className="text-[12px] text-[var(--text-muted-strong)]">{filtered.length} mẫu</span>
              {activeFilters > 0 && (
                <button type="button" onClick={clearFilters} className="dd-link text-[13px] font-semibold text-[var(--accent)]">
                  <IconClose size={12} /> {LISTING_CHIP_COPY.clearAll}
                </button>
              )}
            </div>

            {!productsData && !failed ? (
              <div className={GRID}>
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : failed ? (
              <StateBox title={LISTING_COPY.error.title} body={LISTING_COPY.error.body}>
                <button type="button" onClick={() => mutate()} className="dd-btn dd-btn-solid">
                  {LISTING_COPY.error.retry}
                </button>
                <a href={HOTLINE_TEL} className="dd-btn">
                  {LISTING_COPY.error.call}
                </a>
              </StateBox>
            ) : filtered.length === 0 ? (
              all.length === 0 || scoped.length === 0 ? (
                <StateBox title={LISTING_COPY.empty.title} body={LISTING_COPY.empty.body}>
                  <Link href="/products" className="dd-btn dd-btn-solid">
                    {LISTING_COPY.empty.secondary}
                  </Link>
                </StateBox>
              ) : (
                <StateBox title={LISTING_COPY.filtered.title} body={LISTING_COPY.filtered.body}>
                  <button type="button" onClick={clearFilters} className="dd-btn dd-btn-solid">
                    {LISTING_COPY.filtered.primary}
                  </button>
                  <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" className="dd-btn">
                    Nhắn Zalo
                  </a>
                </StateBox>
              )
            ) : (
              <>
                <div className={GRID}>
                  {visible.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                  <QuickPickTile />
                </div>
                {visible.length < filtered.length && (
                  <div className="mt-4 flex justify-center">
                    <button type="button" onClick={() => setExpanded({ key: filterKey, count: count + PAGE_SIZE })} className="dd-btn min-w-[240px]">
                      {LISTING_COPY.moreButton}
                    </button>
                  </div>
                )}
              </>
            )}
          </Container>
        </>
      )}

      <TrustStrip />

      <Container className="mt-6 grid gap-4 md:mt-8 lg:grid-cols-2 lg:items-start lg:gap-8">
        <section>
          <SectionTitle title="Chọn tranh thế nào" />
          <ol className="dd-card m-0 list-none px-3 py-1">
            {[
              ['Đo chỗ treo', 'Rồi chọn khổ 90×170, 127×237 hoặc 155×255 cm.'],
              ['Chọn khung và đồng', 'Khung gỗ sồi, hương đá hoặc lim. Nền đồng vàng hoặc đồng đỏ.'],
              ['Đặt tranh', 'Đặt trên web, gọi hoặc nhắn Zalo.'],
            ].map(([t, b], i) => (
              <li key={t} className={`flex gap-3 py-3 text-[13px] leading-normal ${i ? 'border-t border-[var(--border-soft)]' : ''}`}>
                <b className="text-[var(--accent)]">{i + 1}</b>
                <span>
                  <b>{t}.</b> {b}
                </span>
              </li>
            ))}
          </ol>
        </section>
        <section>
          <SectionTitle title="Hỏi đáp" action={{ label: 'Xem thêm', href: '/faq' }} />
          <div className="dd-card overflow-hidden">
            {FAQ_ITEMS.slice(0, 3).map((f, i) => (
              <details key={f.q} open={i === 0} className={i ? 'border-t border-[var(--border-soft)]' : ''}>
                <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 px-3 text-[14px] font-semibold">
                  {f.q}
                  <span aria-hidden="true" className="text-[var(--accent)]">+</span>
                </summary>
                <p className="m-0 px-3 pb-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </Container>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Bộ lọc"
        footer={
          <>
            <button type="button" onClick={clearFilters} className="dd-btn min-h-12 flex-1">
              Xoá lọc
            </button>
            <button type="button" onClick={() => setSheetOpen(false)} className="dd-btn dd-btn-solid min-h-12 flex-[2]">
              Xem {filtered.length} mẫu
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          {sizeSelect}
          {priceSelect}
          {toneSwatches}
        </div>
      </BottomSheet>

      <div className="flex-1" />
      <Footer />
    </div>
  )
}

function StateBox({ title, body, children }: { title: string; body: string; children: React.ReactNode }) {
  return (
    <div className="dd-card flex flex-col items-center gap-3 px-4 py-8 text-center">
      <h2 className="m-0 text-[22px] font-semibold leading-snug">{title}</h2>
      <p className="m-0 max-w-[520px] text-[14px] leading-relaxed text-[var(--text-secondary)]">{body}</p>
      <div className="flex flex-wrap justify-center gap-2">{children}</div>
    </div>
  )
}
