// URL state of the listing: ?occasion=<id> and ?size=127x237. Pure (no '@/' imports) for `node --test`.
import { OCCASIONS, occasionIndex } from './listing-occasions.ts'
import { ROOM_SIZES, parseSizeParam } from './room-fit.ts'

export interface ListingParams {
  /** Index in OCCASIONS (0 = "Tất cả"). */
  occasion: number
  /** Index in ROOM_SIZES, or null for "Tất cả" sizes. */
  size: number | null
}

export function parseListingParams(params: { get(key: string): string | null } | null | undefined): ListingParams {
  return {
    occasion: occasionIndex(params?.get('occasion')),
    size: parseSizeParam(params?.get('size')),
  }
}

/** New query string (with no leading "?") that keeps every other parameter and sets occasion and size. */
export function listingSearch(current: string, occasion: number, size: number | null): string {
  const params = new URLSearchParams(current)
  params.delete('occasion')
  params.delete('size')
  if (occasion > 0 && OCCASIONS[occasion]) params.set('occasion', OCCASIONS[occasion].id)
  if (size !== null && ROOM_SIZES[size]) params.set('size', ROOM_SIZES[size].param)
  return params.toString()
}

/** Product link from a listing card: carries ?size=127x237 when a size is chosen. */
export function listingCardHref(productId: string, size: number | null): string {
  const base = `/products/${productId}`
  return size !== null && ROOM_SIZES[size] ? `${base}?size=${ROOM_SIZES[size].param}` : base
}
