import type { CartItem, Order, SavedProductVariant } from '@/lib/types'

const SAVED_KEY = 'ddtt_saved'
const CART_KEY = 'ddtt_cart'
const LOCAL_ORDERS_KEY = 'ddtt_orders'

/** Fired on this tab after every successful write, so the badges and pages re-read what is really stored. */
export const STORAGE_EVENT = 'ddtt:storage'

// getItem can throw when the browser blocks storage, so a read never throws.
function readRaw(key: string): string | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function readCartRaw(): string | null {
  return readRaw(CART_KEY)
}

export function readSavedRaw(): string | null {
  return readRaw(SAVED_KEY)
}

function parseArray(raw: string | null): unknown[] {
  if (!raw) return []
  try {
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// Entries of the wrong shape are dropped, so one bad entry cannot break the whole page.
export function parseCart(raw: string | null): CartItem[] {
  return parseArray(raw).filter(
    (e): e is CartItem =>
      isObject(e) && typeof e.productId === 'string' && typeof e.quantity === 'number' && Number.isFinite(e.quantity)
  )
}

export function parseSaved(raw: string | null): SavedProductVariant[] {
  return parseArray(raw).filter((e): e is SavedProductVariant => isObject(e) && typeof e.productId === 'string')
}

/** False when the browser refused the write (storage blocked or full). The stored data is then unchanged. */
function writeJson<T>(key: string, value: T): boolean {
  if (typeof window === 'undefined') return false
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    return false
  }
  window.dispatchEvent(new Event(STORAGE_EVENT))
  return true
}

export function getSavedProducts(): SavedProductVariant[] {
  return parseSaved(readSavedRaw())
}

export function getSavedProductIds(): string[] {
  return getSavedProducts().map((p) => p.productId)
}

/** Saves or un-saves the painting. Returns whether the write went through. */
export function toggleSavedProduct(productId: string, attrs?: Record<string, string>, sizeId?: string): boolean {
  const current = getSavedProducts()
  const index = current.findIndex((p) => p.productId === productId)
  const next =
    index >= 0
      ? current.filter((_, i) => i !== index)
      : [{ productId, attrs, sizeId: sizeId || undefined }, ...current]
  return writeJson(SAVED_KEY, next)
}

export function setSavedProducts(variants: SavedProductVariant[]): boolean {
  return writeJson(SAVED_KEY, variants)
}

/** Removes a saved painting and says what was removed and where, so it can be put back. Null: not there, or the write failed. */
export function removeSavedProduct(productId: string): { variant: SavedProductVariant; index: number } | null {
  const current = getSavedProducts()
  const index = current.findIndex((p) => p.productId === productId)
  if (index < 0) return null
  const variant = current[index]
  if (!writeJson(SAVED_KEY, current.filter((_, i) => i !== index))) return null
  return { variant, index }
}

/** Puts a removed painting back at its place, unless it was saved again meanwhile. */
export function restoreSavedProduct(variant: SavedProductVariant, index: number): boolean {
  const current = getSavedProducts()
  if (current.some((p) => p.productId === variant.productId)) return true
  const next = [...current]
  next.splice(Math.min(Math.max(index, 0), next.length), 0, variant)
  return writeJson(SAVED_KEY, next)
}

export function getCartItems(): CartItem[] {
  return parseCart(readCartRaw())
}

export function setCartItems(items: CartItem[]): boolean {
  return writeJson(CART_KEY, items)
}

/** Identity of a cart line: painting + size + options (option order does not matter). */
export function lineKey(item: { productId: string; sizeId?: string; selectedAttrs?: Record<string, string> }): string {
  const attrs = Object.entries(item.selectedAttrs ?? {}).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  return JSON.stringify([item.productId, item.sizeId ?? '', attrs])
}

export function upsertCartItem(item: CartItem): boolean {
  const items = [...getCartItems()]
  const key = lineKey(item)
  const index = items.findIndex((entry) => lineKey(entry) === key)
  if (index >= 0) {
    items[index] = { ...items[index], quantity: items[index].quantity + item.quantity }
  } else {
    items.push(item)
  }
  return writeJson(CART_KEY, items)
}

/** Sets the quantity of one line, read from what is stored now. False: bad quantity, line gone, or write failed. */
export function setCartQuantity(key: string, quantity: number): boolean {
  if (!Number.isInteger(quantity) || quantity < 1) return false
  const items = getCartItems()
  const index = items.findIndex((entry) => lineKey(entry) === key)
  if (index < 0) return false
  const next = items.map((entry, i) => (i === index ? { ...entry, quantity } : entry))
  return writeJson(CART_KEY, next)
}

/**
 * Keeps the stored copy of the price, picture and name in step with the shop. Writes only when something changed,
 * and never touches quantity. Prices shown on screen never come from here.
 */
export function updateCartLines(updates: Record<string, { unitPrice: number; variantImageUrl?: string; productTitle?: string }>): boolean {
  const items = getCartItems()
  let changed = false
  const next = items.map((entry) => {
    const update = updates[lineKey(entry)]
    if (!update) return entry
    const variantImageUrl = update.variantImageUrl ?? entry.variantImageUrl
    const productTitle = update.productTitle || entry.productTitle
    if (entry.unitPrice === update.unitPrice && entry.variantImageUrl === variantImageUrl && entry.productTitle === productTitle) return entry
    changed = true
    return { ...entry, unitPrice: update.unitPrice, variantImageUrl, productTitle }
  })
  return changed ? writeJson(CART_KEY, next) : true
}

/** Removes one line and says what was removed and where, so it can be put back. Null: not there, or the write failed. */
export function removeCartLine(key: string): { item: CartItem; index: number } | null {
  const items = getCartItems()
  const index = items.findIndex((entry) => lineKey(entry) === key)
  if (index < 0) return null
  const item = items[index]
  if (!writeJson(CART_KEY, items.filter((_, i) => i !== index))) return null
  return { item, index }
}

/** Puts a removed line back at its place. If the same line was added again meanwhile, the quantities are added. */
export function restoreCartLine(item: CartItem, index: number): boolean {
  const items = [...getCartItems()]
  const key = lineKey(item)
  const existing = items.findIndex((entry) => lineKey(entry) === key)
  if (existing >= 0) {
    items[existing] = { ...items[existing], quantity: items[existing].quantity + item.quantity }
  } else {
    items.splice(Math.min(Math.max(index, 0), items.length), 0, item)
  }
  return writeJson(CART_KEY, items)
}

export function clearCart(): boolean {
  return setCartItems([])
}

export function getLocalOrders(): Order[] {
  return parseArray(readRaw(LOCAL_ORDERS_KEY)) as Order[]
}

export function saveLocalOrder(order: Order): Order[] {
  const current = getLocalOrders()
  const next = [order, ...current]
  writeJson(LOCAL_ORDERS_KEY, next)
  return next
}
