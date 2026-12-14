import { fetchCampaigns, fetchProduct } from '@/lib/storefront-api'
import { pickVariantImage } from '@/lib/image'
import { variantPrice } from '@/lib/sku'
import { variantSale, type CampaignRule } from '@/lib/campaign-price'
import type { CartItem } from '@/lib/types'

export interface CartLinePrice {
  /** List price for the chosen size and options. */
  listPrice: number
  /** Price charged now: the live sale price, or the list price when no campaign applies. */
  price: number
  /** Live campaign that applies to this line, or null (expired or never on sale). */
  campaign: CampaignRule | null
  /** Discount badge without the sign, e.g. "15" or "5.88". Null without a campaign. */
  percent: string | null
  /** False when this size/option combination is no longer sold. Price is 0 and the line must not be ordered. */
  available: boolean
  /** Size code (e.g. 90-170) of the chosen size, the key the backend prices by. */
  sizeCode: string | null
  /** Real image of this exact variant (variant image, else the product's primary image), or null when it has none. */
  imageUrl: string | null
}

// Resolves current prices for cart items from live product and campaign data, using the
// same rules as the product page. Keyed by cart index. Items whose product could not be
// fetched are omitted, so callers fall back to the stored unitPrice for them.
export async function fetchLivePrices(items: CartItem[]): Promise<Record<number, CartLinePrice>> {
  const uniqueIds = [...new Set(items.map((i) => i.productId))]
  const [products, campaigns] = await Promise.all([
    Promise.all(uniqueIds.map((id) => fetchProduct(id))),
    fetchCampaigns(),
  ])
  const map: Record<number, CartLinePrice> = {}
  items.forEach((item, idx) => {
    const product = products[uniqueIds.indexOf(item.productId)]
    if (!product) return
    const size = product.sizes.find((s) => s.id === item.sizeId)
    const sizeCode = size?.code ?? null
    const imageUrl = (pickVariantImage(product.images, item.selectedAttrs ?? {}) ?? product.images[0])?.url ?? null
    const listPrice = variantPrice(product, sizeCode, item.selectedAttrs ?? {})
    if (listPrice === null) {
      map[idx] = { listPrice: 0, price: 0, campaign: null, percent: null, available: false, sizeCode, imageUrl }
      return
    }
    const view = variantSale(listPrice, product, campaigns)
    // When there's no active campaign, always use listPrice (never fall back to stale discountPrice)
    const price = !view.campaign ? listPrice : view.price
    map[idx] = { listPrice, price, campaign: view.campaign, percent: view.percent, available: true, sizeCode, imageUrl }
  })
  return map
}

/** Drops the price of a removed cart line and shifts the later indices down by one. */
export function dropLinePrice(
  prices: Record<number, CartLinePrice>,
  removedIndex: number
): Record<number, CartLinePrice> {
  const next: Record<number, CartLinePrice> = {}
  for (const [key, value] of Object.entries(prices)) {
    const index = Number(key)
    if (index === removedIndex) continue
    next[index > removedIndex ? index - 1 : index] = value
  }
  return next
}
