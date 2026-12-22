'use client'

import { useRouter } from 'next/navigation'
import { PRODUCT_GRID, ProductCard, ProductCardSkeleton } from '@/components/ui/ProductCard'
import { SectionTitle } from '@/components/ui/SectionTitle'
import type { Product } from '@/lib/types'

// "Sản phẩm liên quan": 2 cards on the phone, 3 on the tablet, 4 on desktop.
export function RelatedProducts({ products, loading }: { products: Product[]; loading: boolean }) {
  const router = useRouter()
  if (!loading && products.length === 0) return null
  return (
    <section>
      <SectionTitle title="Sản phẩm liên quan" action={{ label: 'Xem tất cả', href: '/products' }} />
      <div className={PRODUCT_GRID}>
        {loading
          ? [0, 1, 2, 3].map((i) => (
              <div key={i} className={i === 2 ? 'hidden md:block' : i === 3 ? 'hidden lg:block' : undefined}>
                <ProductCardSkeleton />
              </div>
            ))
          : products.slice(0, 4).map((prod, index) => (
              <div key={prod.id} className={index === 2 ? 'hidden md:block' : index === 3 ? 'hidden lg:block' : undefined}>
                <ProductCard product={prod} onOpen={() => router.push(`/products/${prod.id}`)} />
              </div>
            ))}
      </div>
    </section>
  )
}
