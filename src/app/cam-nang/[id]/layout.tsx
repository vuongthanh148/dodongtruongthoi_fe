import type { Metadata } from 'next'
import { SITE_NAME, SITE_URL } from '@/lib/constants'
import { BLOG_POSTS } from '@/lib/content-data'
import { JsonLd, breadcrumbJsonLd, pageMeta } from '@/lib/seo'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const post = BLOG_POSTS.find((p) => p.id === id)
  if (!post) return {}
  return pageMeta({
    title: `${post.title} | ${SITE_NAME}`,
    description: post.excerpt.slice(0, 160),
    path: `/cam-nang/${post.id}`,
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
  const [dd, mm, yyyy] = (post?.date ?? '').split('/')
  const published = yyyy && mm && dd ? `${yyyy}-${mm}-${dd}` : undefined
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
              mainEntityOfPage: `${SITE_URL}/cam-nang/${post.id}`,
              author: { '@type': 'Organization', name: SITE_NAME },
              ...(post.heroImage ? { image: `${SITE_URL}${post.heroImage.src}` } : {}),
              publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: `${SITE_URL}/chim-lac.png` } },
            }}
          />
          <JsonLd
            data={breadcrumbJsonLd([
              { name: 'Trang chủ', path: '/' },
              { name: 'Cẩm nang', path: '/cam-nang' },
              { name: post.title, path: `/cam-nang/${post.id}` },
            ])}
          />
        </>
      ) : null}
      {children}
    </>
  )
}
