// What each photo in a product gallery shows. The CMS has no such field (its "name" is a file name), so photos the shop has
// looked at are listed here by library image id. A photo that is not listed is called "Ảnh n": never guess.
// Pure (type imports only) for `node --test`.

export interface GalleryPhoto {
  id: string
  url: string
  label: string
  /** False when the label is only the photo's number. */
  known: boolean
}

export const ON_WALL = 'Treo trên tường'

const LABELS: Record<string, Record<string, string>> = {
  'coi-nguon-que-huong': {
    '588baad5-24e2-4797-8ca3-e944b139c757': 'Chính diện',
    '41f7284b-8468-4a7d-adb2-74092d60aa86': ON_WALL,
  },
}

// Close-ups in /public. They show Cội Nguồn Quê Hương only: never list them under another painting.
const CLOSE_UPS: Record<string, { url: string; label: string }[]> = {
  'coi-nguon-que-huong': [
    { url: '/craft-detail/tan-da-chiem-noi.jpg', label: 'Nét chạm nổi' },
    { url: '/craft-detail/khung-go-va-nen-dong.jpg', label: 'Khung gỗ' },
  ],
}

/** The product's own photos in CMS order, then its close-ups. A product without photos stays without any. */
export function galleryPhotos(productId: string, images: { id: string; image_id: string; url: string }[]): GalleryPhoto[] {
  if (images.length === 0) return []
  const own = images.map((img, i) => {
    const label = LABELS[productId]?.[img.image_id]
    return { id: img.id, url: img.url, label: label ?? `Ảnh ${i + 1}`, known: !!label }
  })
  return [...own, ...(CLOSE_UPS[productId] ?? []).map((c) => ({ ...c, id: c.url, known: true }))]
}
