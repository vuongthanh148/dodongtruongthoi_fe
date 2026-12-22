import { imgUrl } from '@/lib/image'
import type { Product } from '@/lib/types'

// Straight-on photo of the whole painting (frame included) that hangs in the living-room drawing.
// How the shop adds one: docs/ROOM_PHOTOS.md. Naming rule: a product image whose CMS name (lowercased, trimmed,
// without extension) equals or contains 'chinh-dien' is used for the picker. If there is none, the static file below
// is used. A product with neither is left out of the picker.

export interface RoomPhoto {
  src: string
  /** width / height of the photo; null = the photo already has the size's own ratio. */
  ratio: number | null
}

export const FRONT_VIEW_NAME = 'chinh-dien'

// width / height of public/room/<id>.jpg. Temporary photos: the shop's own pictures, straightened and cropped to the frame
// (vinh-quy-bai-to, ngoc-duong-phu-quy and ma-dao-thanh-cong still carry the phone number).
export const ROOM_PHOTOS: Record<string, { ratio: number }> = {
  'coi-nguon-que-huong': { ratio: 1.89 },
  'vinh-quy-bai-to': { ratio: 1.66 },
  'ngoc-duong-phu-quy': { ratio: 1.87 },
  'ma-dao-thanh-cong': { ratio: 1.645 },
  'thuan-buom-xuoi-gio': { ratio: 1.41 },
  'chim-cong': { ratio: 1.88 },
  'bua-tiec-ly': { ratio: 2 },
}

function baseName(name: string): string {
  return name.trim().toLowerCase().replace(/\.[a-z0-9]{2,5}$/, '')
}

export function roomPhoto(product: Pick<Product, 'id' | 'images'>): RoomPhoto | null {
  const front = product.images.find((img) => baseName(img.name ?? '').includes(FRONT_VIEW_NAME))
  if (front) return { src: imgUrl(front.url, { w: 1200 }), ratio: null }
  const own = ROOM_PHOTOS[product.id]
  if (own) return { src: `/room/${product.id}.jpg`, ratio: own.ratio }
  return null
}
