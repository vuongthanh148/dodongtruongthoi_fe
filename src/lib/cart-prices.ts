import { loadCampaigns, loadProduct } from '@/lib/storefront-api'
import { lineKey } from '@/lib/storage'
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
  /** Live product title, or null when the product is gone (404). The stored name is used then. */
  title: string | null
}

/** Name to show for a cart line: the live title when known, else the name stored on the device. */
export function lineTitle(item: CartItem, line: Pick<CartLinePrice, 'title'> | undefined): string {
  return line?.title || item.productTitle || item.productId
}

export type PriceStatus = 'loading' | 'ready' | 'failed'

// Resolves current prices for cart items from live product and campaign data, using the
// same rules as the product page. Keyed by lineKey, so removing or adding a line can never move a price
// onto another painting. Any failure rejects the whole call: a price is either confirmed or unknown, never guessed.
export async function fetchLivePrices(items: CartItem[]): Promise<Record<string, CartLinePrice>> {
  const uniqueIds = [...new Set(items.map((i) => i.productId))]
  const [products, campaigns] = await Promise.all([
    Promise.all(uniqueIds.map((id) => loadProduct(id))),
    loadCampaigns(),
  ])
  const map: Record<string, CartLinePrice> = {}
  items.forEach((item) => {
    const product = products[uniqueIds.indexOf(item.productId)]
    const key = lineKey(item)
    if (!product) {
      // The server answered 404: this painting is really gone.
      map[key] = { listPrice: 0, price: 0, campaign: null, percent: null, available: false, sizeCode: null, imageUrl: null, title: null }
      return
    }
    const size = product.sizes.find((s) => s.id === item.sizeId)
    const sizeCode = size?.code ?? null
    const imageUrl = (pickVariantImage(product.images, item.selectedAttrs ?? {}) ?? product.images[0])?.url ?? null
    const listPrice = variantPrice(product, sizeCode, item.selectedAttrs ?? {})
    if (listPrice === null) {
      map[key] = { listPrice: 0, price: 0, campaign: null, percent: null, available: false, sizeCode, imageUrl, title: product.title }
      return
    }
    const view = variantSale(listPrice, product, campaigns)
    // When there's no active campaign, always use listPrice (never fall back to stale discountPrice)
    const price = !view.campaign ? listPrice : view.price
    map[key] = { listPrice, price, campaign: view.campaign, percent: view.percent, available: true, sizeCode, imageUrl, title: product.title }
  })
  return map
}
