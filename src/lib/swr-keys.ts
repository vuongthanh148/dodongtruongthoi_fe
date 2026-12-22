export const SWR_KEYS = {
  categories: 'categories',
  category: (id: string) => `category:${id}`,
  products: 'products',
  /** The server's stored copy (lib/product-list.ts): quick, at most about a minute behind. */
  quickProducts: 'quick-products',
  productsByCategory: (id: string) => `products:${id}`,
  product: (id: string) => `product:${id}`,
  reviews: (productId: string) => `reviews:${productId}`,
  banners: 'banners',
  campaigns: 'campaigns',
  customerPhotos: 'customerPhotos',
  settings: 'settings',
  bankSettings: 'bank-settings',
  orders: (phone: string) => `orders:${phone}`,
  order: (id: string) => `order:${id}`,
} as const
