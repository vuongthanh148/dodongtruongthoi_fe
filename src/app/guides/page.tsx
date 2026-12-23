'use client'

import { useMemo, useState } from 'react'
import useSWR from 'swr'
import { ContentPageShell } from '@/components/content/ContentPageShell'
import { OccasionTile } from '@/components/content/OccasionTile'
import { PostLeadCard, PostRowCard } from '@/components/content/PostCard'
import { Container } from '@/components/layout/Container'
import { PageHead } from '@/components/layout/PageHead'
import { PRODUCT_GRID, ProductCard, ProductCardSkeleton } from '@/components/ui/ProductCard'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { BLOG_COPY, BLOG_POSTS, BLOG_TAGS, CONTENT_PAGE_META } from '@/lib/content-data'
import { fetchQuickProducts } from '@/lib/product-list'
import { SWR_KEYS } from '@/lib/swr-keys'

// "Sản phẩm liên quan": Cội Nguồn, Ngọc Đường nền đen, Ngọc Đường (id chim-cong) (the three in DenseBlog), then the occasion tile.
const RELATED_IDS = ['coi-nguon-que-huong', 'ngoc-duong-phu-quy', 'chim-cong']

export default function BlogListPage() {
  const [tag, setTag] = useState<string>(BLOG_COPY.allTag)
  const { data: products, isLoading } = useSWR(SWR_KEYS.quickProducts, fetchQuickProducts, { revalidateOnFocus: false })

  const filtered = useMemo(() => (tag === BLOG_COPY.allTag ? BLOG_POSTS : BLOG_POSTS.filter((p) => p.tag === tag)), [tag])
  const [lead, ...rest] = filtered
  const related = RELATED_IDS.flatMap((id) => products?.find((p) => p.id === id) ?? [])

  return (
    <ContentPageShell topTitle={CONTENT_PAGE_META.blog.topTitle} crumbs={CONTENT_PAGE_META.blog.crumbs}>
      <PageHead title={CONTENT_PAGE_META.blog.title} />
      <Container className="w-full pb-8 md:pb-10">
        <div role="group" aria-label={BLOG_COPY.topicsLabel} className="noscroll -mx-4 mb-2 flex gap-2 overflow-x-auto px-4 md:mx-0 md:mb-3 md:px-0">
          {BLOG_TAGS.map((t) => {
            const active = t === tag
            return (
              <button
                key={t}
                type="button"
                aria-pressed={active}
                onClick={() => setTag(t)}
                className={`min-h-11 shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-4 text-[16px] font-medium ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent,#fffdf7)]'
                    : 'border-[var(--border-control)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                }`}
              >
                {t}
              </button>
            )
          })}
        </div>

        {lead ? (
          <div className="grid grid-cols-1 items-stretch gap-2 md:gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <PostLeadCard post={lead} />
            {rest.length > 0 ? (
              <div className="flex min-w-0 flex-col gap-2 md:gap-3">
                {rest.map((post) => (
                  <PostRowCard key={post.id} post={post} className="lg:flex-1" />
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        <section className="mt-8 md:mt-10">
          <SectionTitle title="Sản phẩm liên quan" action={{ label: 'Xem tất cả', href: '/products' }} />
          <div className={PRODUCT_GRID}>
            {isLoading
              ? [0, 1, 2].map((i) => <ProductCardSkeleton key={i} />)
              : related.map((p, i) => (
                  <div key={p.id} className={`min-w-0 [&>*]:h-full ${i === 2 ? 'md:max-lg:hidden' : ''}`}>
                    <ProductCard product={p} />
                  </div>
                ))}
            <OccasionTile products={products ?? []} />
          </div>
        </section>
      </Container>
    </ContentPageShell>
  )
}
