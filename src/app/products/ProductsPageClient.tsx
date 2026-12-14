'use client'

import { ListingView } from '@/components/listing/ListingView'
import type { Category, Product } from '@/lib/types'

export function ProductsPageClient({
  initialProducts,
  initialCategories,
}: {
  initialProducts: Product[]
  initialCategories: Category[]
}) {
  return <ListingView initialProducts={initialProducts} initialCategories={initialCategories} />
}
