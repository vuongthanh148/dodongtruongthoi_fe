import type { ProductSKU } from '@/lib/types'

interface PricedProduct {
  skus: ProductSKU[]
  sizes: Array<{ code: string; price: number }>
  price: number
}

/**
 * Exact list price of one purchasable variant, or null when that combination is not sold.
 *
 * A product with a priced matrix (SKUs) sells only combinations that have a SKU: size plus every
 * option the SKU lists must match. There is no size-only, size-price or base-price fallback, so an
 * unavailable combination can never be shown or charged at another variant's price.
 * A product without any SKU keeps its size price, then its base price.
 * `list_price` is the price before a campaign, when the backend has already applied one.
 */
export function variantPrice(
  product: PricedProduct,
  sizeCode: string | null | undefined,
  selectedAttrs: Record<string, string>
): number | null {
  if (product.skus.length > 0) {
    const code = sizeCode ?? null
    const sku = product.skus.find(
      (s) =>
        (s.size_code ?? null) === code &&
        s.price > 0 &&
        Object.entries(s.attrs).every(([k, v]) => selectedAttrs[k] === v)
    )
    return sku ? (sku.list_price ?? sku.price) : null
  }
  const size = sizeCode ? product.sizes.find((s) => s.code === sizeCode) : undefined
  const price = size && size.price > 0 ? size.price : product.price
  return price > 0 ? price : null
}
