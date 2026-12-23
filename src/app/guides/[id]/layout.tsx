import type { Metadata } from 'next'
import { SITE_NAME, SITE_URL } from '@/lib/constants'
import { BLOG_POSTS } from '@/lib/content-data'
import { JsonLd, breadcrumbJsonLd, faqJsonLd, pageMeta } from '@/lib/seo'
import { ddmmyyyyToIso } from '@/lib/sitemap-dates'

// Articles are static data: build every page ahead of time (the page itself is a client component).
export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ id: post.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const post = BLOG_POSTS.find((p) => p.id === id)
  if (!post) return {}
  return pageMeta({
    title: post.seoTitle ?? `${post.title} | ${SITE_NAME}`,
    description: post.metaDescription ?? post.excerpt.slice(0, 160),
    path: `/guides/${post.id}`,
    image: post.heroImage ? new URL(post.heroImage.src, SITE_URL).href : undefined,
  })
}

export default async function ArticleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const post = BLOG_POSTS.find((p) => p.id === id)
  const published = ddmmyyyyToIso(post?.date)
  return (
    <>
      {post ? (
        <>
          <JsonLd
            data={{
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: post.title,
              description: post.excerpt,
              inLanguage: 'vi-VN',
              ...(published ? { datePublished: published } : {}),
              mainEntityOfPage: `${SITE_URL}/guides/${post.id}`,
              author: { '@type': 'Organization', name: SITE_NAME },
              ...(post.heroImage ? { image: new URL(post.heroImage.src, SITE_URL).href } : {}),
              publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: `${SITE_URL}/chim-lac.png` } },
            }}
          />
          {post.faq ? <JsonLd data={faqJsonLd(post.faq)} /> : null}
          <JsonLd
            data={breadcrumbJsonLd([
              { name: 'Trang chủ', path: '/' },
              { name: 'Cẩm nang', path: '/guides' },
              { name: post.title, path: `/guides/${post.id}` },
            ])}
          />
        </>
      ) : null}
      {children}
    </>
  )
}
