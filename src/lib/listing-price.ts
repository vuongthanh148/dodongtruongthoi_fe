// Price range printed on a listing card. Pure (no imports) so it can be unit-tested with `node --test`.
// The range is across the sizes of the product's default variant (its default frame, copper and finish),
// from the priced SKUs, so it follows the CMS prices. Example: gỗ sồi + đồng vàng, 3 sizes.

export interface PriceSku {
  attrs: Record<string, string>
  price: number
  list_price?: number | null
}

/** "5,0–13,5 triệu" (comma decimal, en dash, no spaces). One figure when min equals max. */
export function formatRange(min: number, max: number): string {
  const m = (n: number) => (n / 1_000_000).toFixed(1).replace('.', ',')
  return max > min ? `${m(min)}–${m(max)} triệu` : `${m(min)} triệu`
}

export function defaultVariantRange(
  skus: PriceSku[],
  defaultVariant: Record<string, string>,
  fallback: number
): { min: number; max: number } {
  const matching = skus.filter((k) =>
    Object.entries(defaultVariant).every(([key, value]) => !(key in k.attrs) || k.attrs[key] === value)
  )
  const pool = matching.length ? matching : skus
  const prices = pool.map((k) => k.list_price ?? k.price).filter((n) => n > 0)
  if (!prices.length) return { min: fallback, max: fallback }
  return { min: Math.min(...prices), max: Math.max(...prices) }
}

export interface SizedSku extends PriceSku {
  size_code: string | null
}

/**
 * List price of the default variant at one size, or null when the product has no such size
 * (the card then keeps its range). Same default-variant rule as defaultVariantRange, but never
 * falls back to another variant: a size the default variant does not sell gives null.
 */
export function priceAtSize(
  skus: SizedSku[],
  defaultVariant: Record<string, string>,
  sizeCode: string
): number | null {
  const prices = skus
    .filter(
      (k) =>
        k.size_code === sizeCode &&
        Object.entries(defaultVariant).every(([key, value]) => !(key in k.attrs) || k.attrs[key] === value)
    )
    .map((k) => k.list_price ?? k.price)
    .filter((n) => n > 0)
  return prices.length ? Math.min(...prices) : null
}

/** True when the default variant is "khung gỗ sồi, đồng vàng", the variant the listing note names. */
export function isOakGoldDefault(defaultVariant: Record<string, string>): boolean {
  const norm = (v: string | undefined) => (v ?? '').toLocaleLowerCase('vi').trim()
  return norm(defaultVariant['khung']) === 'gỗ sồi' && norm(defaultVariant['chat_lieu']) === 'đồng vàng'
}
