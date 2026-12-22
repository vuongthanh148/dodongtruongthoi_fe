import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/constants'
import { BLOG_POSTS } from '@/lib/content-data'
import { PUBLISHED_POLICIES, policyPath } from '@/lib/policies'
import { fetchProductList } from '@/lib/product-list'
import { fetchCategories } from '@/lib/storefront-api'

const STATIC_ROUTES = ['', '/products', '/categories', '/craft-village', '/how-to-buy', '/guides', '/faq', '/contact', '/privacy-policy', '/policies', ...PUBLISHED_POLICIES.map((p) => policyPath(p.id))]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([fetchProductList(), fetchCategories()])

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === '' ? 'daily' : 'weekly',
    priority: path === '' ? 1 : 0.7,
  }))

  const productEntries: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${SITE_URL}/products/${product.id}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  const categoryEntries: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${SITE_URL}/categories/${category.id}`,
    changeFrequency: 'weekly',
    priority: 0.6,
  }))

  const articleEntries: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${SITE_URL}/guides/${post.id}`,
    changeFrequency: 'monthly',
    priority: 0.5,
  }))

  return [...staticEntries, ...categoryEntries, ...productEntries, ...articleEntries]
}
