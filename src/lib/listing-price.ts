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
