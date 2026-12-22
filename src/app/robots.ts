import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/constants'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/cart', '/checkout', '/orders', '/preview', '/saved'],
      },
      // AI search and assistant crawlers are welcome on the public pages (not on the private ones).
      {
        userAgent: ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot', 'Google-Extended', 'Applebot-Extended'],
        allow: ['/', '/llms.txt'],
        disallow: ['/admin', '/cart', '/checkout', '/orders', '/preview', '/saved'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
