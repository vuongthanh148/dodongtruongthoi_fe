import { pickFront } from '@/lib/front-photo'
import { imgUrl } from '@/lib/image'
import type { Product } from '@/lib/types'

// Straight-on photo of the whole painting (frame included) that hangs in the living-room drawing.
// The shop adds one per size in the product editor (docs/ROOM_PHOTOS.md, lib/front-photo.ts). Without one, the static
// file below is used. A product with neither is left out of the picker.

export interface RoomPhoto {
  src: string
  /** width / height of the photo; null = the photo already has the size's own ratio. */
  ratio: number | null
}

// width / height of public/room/<id>.jpg: the shop's own photos, straightened and cropped to the frame.
export const ROOM_PHOTOS: Record<string, { ratio: number }> = {
  'coi-nguon-que-huong': { ratio: 1.89 },
  'vinh-quy-bai-to': { ratio: 1.939 },
  'ngoc-duong-phu-quy': { ratio: 1.931 },
  'ma-dao-thanh-cong': { ratio: 1.878 },
  'thuan-buom-xuoi-gio': { ratio: 1.409 },
  'chim-cong': { ratio: 1.895 },
  'bua-tiec-ly': { ratio: 2.016 },
}

/** Photo for one size: the CMS photo of that size, a general CMS front photo, or the static file. */
export function roomPhoto(product: Pick<Product, 'id' | 'images'>, sizeCode: string): RoomPhoto | null {
  const front = pickFront(product.images, sizeCode)
  if (front) return { src: imgUrl(front.url, { w: 1200 }), ratio: null }
  const own = ROOM_PHOTOS[product.id]
  return own ? { src: `/room/${product.id}.jpg`, ratio: own.ratio } : null
}
