'use client'

import useSWR from 'swr'
import { ProductCard, ProductCardSkeleton } from '@/components/ui/ProductCard'
import { SWR_KEYS } from '@/lib/swr-keys'
import { fetchProduct } from '@/lib/storefront-api'

export const ARTICLE_PRODUCT_ID = 'coi-nguon-que-huong'

// "Sản phẩm trong bài": the painting's own card, loaded from the API. Nothing is shown if the API has no such product.
export function ArticleProductCard({ productId = ARTICLE_PRODUCT_ID }: { productId?: string }) {
  const { data, isLoading } = useSWR(SWR_KEYS.product(productId), () => fetchProduct(productId), { revalidateOnFocus: false })
  if (isLoading) return <ProductCardSkeleton />
  if (!data) return null
  return (
    <div className="[&>*]:h-full">
      <ProductCard product={data} />
    </div>
  )
}
