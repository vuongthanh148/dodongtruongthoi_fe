import type { ProductSKU } from '@/lib/types'

export function resolveSKUPrice(
  skus: ProductSKU[],
  sizeCode: string | null | undefined,
  selectedAttrs: Record<string, string>,
  fallback: number
): number {
  const code = sizeCode ?? null

  // Exact match: size + all SKU attrs present in selected attrs
  // SKU only stores price-affecting attrs — extra selected attrs (display-only) are ignored
  const exact = skus.find(
    (s) =>
      s.size_code === code &&
      s.price > 0 &&
      Object.entries(s.attrs).every(([k, v]) => selectedAttrs[k] === v)
  )
  if (exact) return exact.price

  // Size-only match (ignore variant diff)
  const sizeMatch = skus.find((s) => s.size_code === code && s.price > 0)
  if (sizeMatch) return sizeMatch.price

  return fallback
}
