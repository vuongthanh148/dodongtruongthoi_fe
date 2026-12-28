import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/constants'
import { BLOG_POSTS } from '@/lib/content-data'
import { PUBLISHED_POLICIES, policyPath } from '@/lib/policies'
import { PRODUCT_SEO } from '@/lib/product-seo'
import { fetchProductList } from '@/lib/product-list'
import { ddmmyyyyToIso, newestDate } from '@/lib/sitemap-dates'
import { fetchCategories } from '@/lib/storefront-api'

const STATIC_ROUTES = ['', '/products', '/categories', '/craft-village', '/how-to-buy', '/guides', '/faq', '/contact', '/privacy-policy', '/policies', ...PUBLISHED_POLICIES.map((p) => policyPath(p.id))]

// Date each fixed page's text last changed. Kept by hand: change the date when the page's text changes.
const FIXED_PAGE_DATES: Record<string, string> = {
  '/craft-village': '2026-12-22',
  '/how-to-buy': '2026-12-22',
  '/faq': '2026-12-22',
  '/contact': '2026-12-22',
  '/policies': '2026-12-22',
  '/privacy-policy': '2026-12-20',
  ...Object.fromEntries(PUBLISHED_POLICIES.map((p) => [policyPath(p.id), '2026-12-22'])),
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([fetchProductList(), fetchCategories()])

  // Real dates only: a missing date leaves lastModified out, never "now".
  const newestPainting = newestDate(products.map((product) => product.updatedAt))
  const newestArticle = newestDate(BLOG_POSTS.map((post) => ddmmyyyyToIso(post.date)))
  const dynamicPageDates: Record<string, string | undefined> = {
    '': newestPainting,
    '/products': newestPainting,
    '/categories': newestDate([newestPainting, ...categories.map((category) => category.updatedAt)]),
    '/guides': newestArticle,
  }

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((path) => {
    const lastModified = path in dynamicPageDates ? dynamicPageDates[path] : FIXED_PAGE_DATES[path]
    return {
      url: `${SITE_URL}${path}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: path === '' ? 'daily' : 'weekly',
      priority: path === '' ? 1 : 0.7,
    }
  })

  const productEntries: MetadataRoute.Sitemap = products.map((product) => {
    // The later of the painting's own change and its long text's change.
    const lastModified = newestDate([product.updatedAt, PRODUCT_SEO[product.id]?.seo.updated])
    return {
      url: `${SITE_URL}/products/${product.id}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: 'weekly',
      priority: 0.8,
    }
  })

  const categoryEntries: MetadataRoute.Sitemap = categories.map((category) => {
    const lastModified = newestDate([
      category.updatedAt,
      ...products.filter((product) => product.categoryId === category.id).map((product) => product.updatedAt),
    ])
    return {
      url: `${SITE_URL}/categories/${category.id}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: 'weekly',
      priority: 0.6,
    }
  })

  const articleEntries: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => {
    const lastModified = ddmmyyyyToIso(post.date)
    return {
      url: `${SITE_URL}/guides/${post.id}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: 'monthly',
      priority: 0.5,
    }
  })

  return [...staticEntries, ...categoryEntries, ...productEntries, ...articleEntries]
}
