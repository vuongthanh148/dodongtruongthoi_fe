// The backend needs about 8 seconds to list the products. The server keeps one copy of that list: pages use it at once,
// and it is renewed in the background when it is older than a minute.
import { loadProduct, loadProducts } from '@/lib/storefront-api'
import type { Product } from '@/lib/types'

export const PRODUCT_LIST_TAG = 'product-list'
export const PRODUCT_LIST_URL = '/api/product-list'
const MAX_AGE_SECONDS = 60

/** Server only. Throws when the backend fails and there is no copy; a failed answer is never kept. */
export function loadProductList(): Promise<Product[]> {
  return loadProducts({ limit: 100 }, { next: { revalidate: MAX_AGE_SECONDS, tags: [PRODUCT_LIST_TAG] } })
}

/**
 * Server only: one painting for its page. Kept for a minute and dropped together with the list on admin saves.
 * Throws when the backend fails, so the last good page keeps being served. Metadata and page share one request
 * because the fetch carries no abort signal.
 */
export function loadProductPage(id: string): Promise<Product | null> {
  return loadProduct(id, { next: { revalidate: MAX_AGE_SECONDS, tags: [PRODUCT_LIST_TAG] } })
}

export function fetchProductList(): Promise<Product[]> {
  return loadProductList().catch(() => [])
}

/** Browser: the same copy, for lists that only point to a painting (related paintings, search box). */
export async function fetchQuickProducts(): Promise<Product[]> {
  const res = await fetch(PRODUCT_LIST_URL)
  if (!res.ok) throw new Error(`product list ${res.status}`)
  return (await res.json()) as Product[]
}
