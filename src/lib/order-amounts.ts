// After an order is placed, the amounts on screen are the ones the shop's server returned, never the browser's own.

export interface ServerOrderLine {
  product_id: string
  unit_price: number
  quantity: number
}

export interface ConfirmedAmounts {
  /** Server total, or null when the response had no valid total (then nothing is shown). */
  total: number | null
  /** Server unit price per line, in the order sent; null when they cannot be matched to what was sent. */
  unitPrices: number[] | null
}

/**
 * `sent` is the lines of the order as submitted. Unit prices are used only when the server returned the same
 * paintings and quantities in the same order and they add up to the server total; otherwise only the total shows.
 */
export function confirmedAmounts(
  sent: Array<{ productId: string; quantity: number }>,
  total: number | null,
  lines: ServerOrderLine[] | null
): ConfirmedAmounts {
  if (total === null || !Number.isFinite(total) || total <= 0) return { total: null, unitPrices: null }
  if (!lines || lines.length !== sent.length) return { total, unitPrices: null }
  const sameLines = lines.every((l, i) => l.product_id === sent[i].productId && l.quantity === sent[i].quantity)
  if (!sameLines) return { total, unitPrices: null }
  const sum = lines.reduce((acc, l) => acc + l.unit_price * l.quantity, 0)
  if (sum !== total) return { total, unitPrices: null }
  return { total, unitPrices: lines.map((l) => l.unit_price) }
}

/** True when the server total is not the total that was on screen when the customer pressed order. */
export function totalChanged(shown: number | null, confirmed: number | null): boolean {
  return shown !== null && confirmed !== null && shown !== confirmed
}
