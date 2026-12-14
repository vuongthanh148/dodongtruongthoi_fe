'use client'

import { ListingView } from '@/components/listing/ListingView'
import type { Category, Product } from '@/lib/types'

export function CategoryPageClient({
  categoryId,
  initialCategories,
  initialProducts,
}: {
  categoryId: string
  initialCategories: Category[]
  initialProducts: Product[]
}) {
  return (
    <ListingView categoryId={categoryId} initialCategories={initialCategories} initialProducts={initialProducts} />
  )
}
