// Price lines on the product page. Pure (no '@/' imports) so `node --test` can run it.
// Prices are VND. Amounts are shown in millions with one decimal at most: '7 triệu', '12,8 triệu'.

/** Price of this size and these options, or null when that combination is not sold. */
export type PriceAt = (sizeCode: string | null | undefined, attrs: Record<string, string>) => number | null

const MINUS = '\u2212'

function millions(vnd: number): string {
  const m = Math.round(Math.abs(vnd) / 100000) / 10
  return `${String(m).replace('.', ',')} triệu`
}

/** 7000000 -> '7 triệu', 12800000 -> '12,8 triệu'. */
export function formatMillions(vnd: number): string {
  return millions(vnd)
}

/** 2000000 -> '+2 triệu', 500000 -> '+0,5 triệu', -500000 -> '−0,5 triệu'; '' when it rounds to 0. */
export function formatDelta(deltaVnd: number): string {
  const r = Math.round(deltaVnd / 100000)
  if (r === 0) return ''
  return `${r > 0 ? '+' : MINUS}${millions(deltaVnd)}`
}

/**
 * Sub line under one option button: its price difference to the group's first value, with every other
 * choice unchanged, read from the SKUs. Empty on the first (base) value, when the difference is 0,
 * or when either combination is not sold.
 */
export function optionDeltaLine(
  price: PriceAt,
  sizeCode: string | null | undefined,
  attrs: Record<string, string>,
  key: string,
  values: readonly string[],
  value: string
): string {
  const first = values[0]
  if (first === undefined || value === first) return ''
  const base = price(sizeCode, { ...attrs, [key]: first })
  const here = price(sizeCode, { ...attrs, [key]: value })
  if (base === null || here === null) return ''
  return formatDelta(here - base)
}
