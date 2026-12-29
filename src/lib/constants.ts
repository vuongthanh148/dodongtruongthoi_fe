export const SITE_NAME = 'Đồ Đồng Trường Thơi'
export const SITE_DESCRIPTION =
  'Tranh đồng chế tác thủ công tại làng nghề Đại Bái, Bắc Ninh. Giao hàng toàn quốc.'
export const SITE_URL = 'https://www.dodong.store'
export const SHOP_EMAIL = 'support@dodong.store'
// Exactly as written on the household business registration certificate.
export const LEGAL_ENTITY = {
  name: 'HỘ KINH DOANH NGUYỄN CÔNG HOÀNG 1995',
  taxCode: '8670345942-001',
  registrationNumber: '21F8014169',
  registeredAddress: 'Khu phố Thường Vũ, Phường An Bình, Thị xã Thuận Thành, Tỉnh Bắc Ninh',
} as const

export function buildMapDirectionsUrl(destination: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`
}

// Exact pin of Cơ sở 2, taken from the shop's Google Maps listing.
export const MAP_COORDS = '21.042698987217115,106.11652201174334'
// Pin only (owner's decision, 30/12/2026): naming the listing here makes Google draw its own card, which misspells the neighbourhood.
// Keep zoom at 16 or more: from 15 out, Google labels a nearby temple with the same misspelling.
const MAP_EMBED_SRC = `https://www.google.com/maps?q=${MAP_COORDS}&z=16&hl=vi&output=embed`

export const STORES = [
  {
    name: 'Xưởng sản xuất & Showroom',
    address: 'Làng Đại Bái, Gia Bình, Bắc Ninh',
    phone: '0912015596',
    mapUrl: buildMapDirectionsUrl(MAP_COORDS),
    mapEmbedUrl: MAP_EMBED_SRC,
    hours: 'Mở cửa 24/24 · mọi ngày',
  },
] as const

// Derived from the single STORES entry so the rest of the app doesn't hand-retype these.
export const HOTLINE = STORES[0].phone
export const SHOP_ADDRESS = STORES[0].address
// The map pin and "Chỉ đường" point at Cơ sở 2 (Thường Vũ), not at the Đại Bái showroom (decision 15/12/2026).
export const BASE_2 = { label: 'Cơ sở 2', place: 'Thường Vũ' } as const
// International dial format for tel: links (HOTLINE is the local 10-digit form).
export const HOTLINE_TEL = `tel:+84${HOTLINE.slice(1)}`

export const SOCIAL_LINKS = {
  zalo: `https://zalo.me/${HOTLINE}`,
  messenger: 'https://m.me/dodongtruongthoi',
  facebook: 'https://facebook.com/dodongtruongthoi',
  tiktok: 'https://tiktok.com/@dodongtruongthoi',
} as const

export const BANNER_AUTO_SCROLL_MS = 3000
export const CUSTOMER_PHOTO_AUTO_SCROLL_MS = 3600
export const FEATURED_PRODUCTS_COUNT = 8
