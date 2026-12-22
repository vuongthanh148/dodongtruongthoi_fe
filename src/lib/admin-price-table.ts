// Price table of the product editor: one row per frame/copper pair, one column per size, prices typed in millions.
// Pure (no '@/' imports) for `node --test`.

export interface PriceSku {
  size_code: string | null
  attrs: Record<string, string>
  /** VND, as text (form state). */
  price: string
}

/** "13500000" -> "13,5". Empty for a missing or zero price. */
export function toMillions(vnd: string): string {
  const value = Number(vnd)
  return Number.isFinite(value) && value > 0 ? String(value / 1_000_000).replace('.', ',') : ''
}

/** "13,5" or "13.5" -> "13500000". "0" for anything that is not a positive number. */
export function fromMillions(text: string): string {
  const clean = text.trim().replace(',', '.')
  if (!/^\d+(\.\d+)?$|^\.\d+$/.test(clean)) return '0'
  return String(Math.round(Number(clean) * 1_000_000))
}

export function hasPrice(sku: PriceSku): boolean {
  const value = Number(sku.price)
  return Number.isFinite(value) && value > 0
}

/** "Thiếu giá: gỗ sồi, đồng đỏ, 127×237 cm" for the first combination without a price, or null. */
export function missingPrice(skus: PriceSku[], sizeLabel: (code: string | null) => string): string | null {
  const missing = skus.filter((sku) => !hasPrice(sku))
  if (missing.length === 0) return null
  const first = [...Object.values(missing[0].attrs), sizeLabel(missing[0].size_code)].filter(Boolean).join(', ')
  const more = missing.length > 1 ? ` (và ${missing.length - 1} ô khác)` : ''
  return `Thiếu giá: ${first}${more}`
}
