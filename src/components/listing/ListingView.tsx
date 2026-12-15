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
import { SearchParamsBridge } from '@/components/SearchParamsBridge'
import { TrustStrip } from '@/components/sections/TrustStrip'
import { ProductCard, ProductCardSkeleton } from '@/components/ui/ProductCard'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { FAQ_ITEMS, LISTING_COPY } from '@/lib/content-data'
import { HOTLINE_TEL, SOCIAL_LINKS } from '@/lib/constants'
import { defaultVariantRange } from '@/lib/listing-price'
import { OCCASIONS, inOccasion } from '@/lib/listing-occasions'
import { fetchCategories, loadProducts } from '@/lib/storefront-api'
import { SWR_KEYS } from '@/lib/swr-keys'
import type { Category, Product } from '@/lib/types'

const PAGE_SIZE = 11
const SEARCH_SUGGESTIONS = ['Cội Nguồn', 'Mã Đáo', 'Chim Công', 'Thuận Buồm', 'Vinh Quy']
const GRID = 'grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3 lg:grid-cols-4 lg:gap-4'

type Sort = 'featured' | 'price-asc' | 'name'

const SORTS: [Sort, string][] = [
  ['featured', 'Mặc định'],
  ['price-asc', 'Giá thấp đến cao'],
  ['name', 'Tên A–Z'],
]

function chipClass(on: boolean) {
  return `inline-flex min-h-11 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border px-4 text-[14px] font-semibold ${
    on
      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent,#fffdf7)]'
      : 'border-[var(--border-control)] bg-[var(--bg-card)] text-[var(--text-primary)]'
  }`
}

const SELECT =
  'h-11 min-w-0 rounded-[6px] border border-[var(--border-control)] bg-[var(--bg-card)] px-2 text-[14px] text-[var(--text-primary)]'

// Lowest price on the card (same figure the card prints), used for sorting.
const fromPrice = (p: Product) => defaultVariantRange(p.skus, p.defaultVariant, p.price).min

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
  const qParam = urlParams?.get('q')?.trim() || undefined

  const [occasion, setOccasion] = useState(0)
  const activeCategoryId = categoryId ?? urlParams?.get('category') ?? 'all'

  const [sort, setSort] = useState<Sort>('featured')
  const [expanded, setExpanded] = useState({ key: '', count: PAGE_SIZE })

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
    if (qParam) {
      const q = qParam.toLocaleLowerCase('vi')
      ps = ps.filter(
        (p) =>
          p.title.toLocaleLowerCase('vi').includes(q) ||
          p.subtitle?.toLocaleLowerCase('vi').includes(q)
      )
    }
    return ps
  }, [all, activeCategoryId, qParam])

  const filtered = useMemo(() => {
    const list = scoped.filter((p) => inOccasion(p.id, OCCASIONS[occasion]))
    if (sort === 'price-asc') list.sort((a, b) => fromPrice(a) - fromPrice(b))
    if (sort === 'name') list.sort((a, b) => a.title.localeCompare(b.title, 'vi'))
    return list
  }, [scoped, occasion, sort])

  const filterKey = JSON.stringify([activeCategoryId, sort, occasion, qParam])
  const count = expanded.key === filterKey ? expanded.count : PAGE_SIZE
  const visible = filtered.slice(0, count)

  const category = categories.find((c) => c.id === categoryId)
  const title = qParam
    ? 'Kết quả tìm kiếm'
    : campaignId
      ? campaignId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
      : categoryId
        ? (category?.name ?? 'Danh mục')
        : 'Tranh đồng'
  const noMatch = !!qParam && !!productsData && scoped.length === 0

  const chips = (
    <div role="group" aria-label="Dịp tặng" className="flex flex-wrap gap-2">
      {OCCASIONS.map((o, i) => (
        <button
          key={o.label}
          type="button"
          aria-pressed={occasion === i}
          onClick={() => setOccasion(i)}
          className={chipClass(occasion === i)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
  const sortSelect = (
    <label className="flex items-center gap-2 whitespace-nowrap text-[14px] text-[var(--text-muted-strong)]">
      Sắp xếp
      <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={SELECT}>
        {SORTS.map(([v, label]) => (
          <option key={v} value={v}>
            {label}
          </option>
        ))}
      </select>
    </label>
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
              <Link
                href="/products"
                className="dd-link text-[var(--accent)] underline"
                onClick={() => setUrlParams(null)}
              >
                Xoá tìm kiếm
              </Link>
            </>
          ) : undefined
        }
      />

      {noMatch ? (
        <>
          <Container>
            <div className="dd-card flex flex-col items-center gap-3 px-4 py-8 text-center">
              <h2 className="m-0 text-[22px] font-semibold leading-snug">
                Không tìm thấy “{qParam}”
              </h2>
              <p className="m-0 max-w-[480px] text-[14px] text-[var(--text-secondary)]">
                0 kết quả. Thử tên tranh ngắn hơn, hoặc chọn một từ khoá bên dưới.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {SEARCH_SUGGESTIONS.map((s) => (
                  <Link
                    key={s}
                    href={`/products?q=${encodeURIComponent(s)}`}
                    className={chipClass(false)}
                  >
                    {s}
                  </Link>
                ))}
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <Link
                  href="/products"
                  className="dd-btn dd-btn-solid"
                  onClick={() => setUrlParams(null)}
                >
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
          <Container>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              {chips}
              <div className="flex flex-1 shrink-0 items-center justify-between gap-4">
                <b aria-live="polite" className="text-[14px] lg:ml-auto">
                  {filtered.length} mẫu
                </b>
                {sortSelect}
              </div>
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
                  <button
                    type="button"
                    onClick={() => setOccasion(0)}
                    className="dd-btn dd-btn-solid"
                  >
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
        </>
      )}

      <TrustStrip />

      <Container className="mt-6 grid gap-4 md:mt-8 lg:grid-cols-2 lg:items-start lg:gap-8">
        <section>
          <SectionTitle title="Chọn tranh thế nào" />
          <ol className="dd-card m-0 list-none px-3 py-1">
            {[
              ['Đo chỗ treo', 'Rồi chọn khổ 90×170, 127×237 hoặc 155×255 cm.'],
              [
                'Chọn khung và đồng',
                'Khung gỗ sồi, hương đá hoặc lim. Nền đồng vàng hoặc đồng đỏ.',
              ],
              ['Đặt tranh', 'Đặt trên web, gọi hoặc nhắn Zalo.'],
            ].map(([t, b], i) => (
              <li
                key={t}
                className={`flex gap-3 py-3 text-[13px] leading-normal ${i ? 'border-t border-[var(--border-soft)]' : ''}`}
              >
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
              <details
                key={f.q}
                open={i === 0}
                className={i ? 'border-t border-[var(--border-soft)]' : ''}
              >
                <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 px-3 text-[14px] font-semibold">
                  {f.q}
                  <span aria-hidden="true" className="text-[var(--accent)]">
                    +
                  </span>
                </summary>
                <p className="m-0 px-3 pb-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </Container>

      <div className="flex-1" />
      <Footer />
    </div>
  )
}

function StateBox({
  title,
  body,
  children,
}: {
  title: string
  body: string
  children: React.ReactNode
}) {
  return (
    <div className="dd-card flex flex-col items-center gap-3 px-4 py-8 text-center">
      <h2 className="m-0 text-[22px] font-semibold leading-snug">{title}</h2>
      <p className="m-0 max-w-[520px] text-[14px] leading-relaxed text-[var(--text-secondary)]">
        {body}
      </p>
      <div className="flex flex-wrap justify-center gap-2">{children}</div>
    </div>
  )
}
