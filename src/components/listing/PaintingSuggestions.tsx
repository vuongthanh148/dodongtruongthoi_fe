'use client'

import useSWR from 'swr'
import { PRODUCT_GRID, ProductCard, ProductCardSkeleton } from '@/components/ui/ProductCard'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { fetchQuickProducts } from '@/lib/product-list'
import { SWR_KEYS } from '@/lib/swr-keys'

const COUNT = 4

// Four paintings under an empty cart or saved list, with the shop's own prices. Nothing is shown if the list fails to load.
export function PaintingSuggestions() {
  const { data, error } = useSWR(SWR_KEYS.quickProducts, fetchQuickProducts, { revalidateOnFocus: false })
  if (error && !data) return null
  if (data?.length === 0) return null
  // The tablet grid has three columns: the fourth painting would stand alone there.
  const cell = (i: number) => (i === 3 ? 'md:max-lg:hidden' : '')
  return (
    <section aria-busy={!data} className="mt-6 md:mt-8">
      <SectionTitle title="Tranh đồng" action={{ label: 'Xem tất cả', href: '/products' }} />
      <div className={PRODUCT_GRID}>
        {data
          ? data.slice(0, COUNT).map((product, i) => (
              <div key={product.id} className={`${cell(i)} [&>*]:h-full`}>
                <ProductCard product={product} />
              </div>
            ))
          : Array.from({ length: COUNT }).map((_, i) => (
              <div key={i} className={cell(i)}>
                <ProductCardSkeleton />
              </div>
            ))}
      </div>
    </section>
  )
}
