import type { Metadata } from 'next'
import { JsonLd, breadcrumbJsonLd, pageMeta } from '@/lib/seo'
import { SITE_NAME, SITE_URL } from '@/lib/constants'
import { LANG_NGHE_ARTICLE } from '@/lib/craft-village'

export const metadata: Metadata = pageMeta({
  title: `${LANG_NGHE_ARTICLE.title} | ${SITE_NAME}`,
  description: LANG_NGHE_ARTICLE.description,
  path: LANG_NGHE_ARTICLE.path,
  // Sharing picture: a real shop photo.
  image: `${SITE_URL}/lang-nghe/coi-nguon-tai-xuong.jpg`,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: LANG_NGHE_ARTICLE.title,
          description: LANG_NGHE_ARTICLE.description,
          inLanguage: 'vi-VN',
          mainEntityOfPage: `${SITE_URL}${LANG_NGHE_ARTICLE.path}`,
          image: LANG_NGHE_ARTICLE.sections.flatMap((s) => ('image' in s ? [`${SITE_URL}${s.image.src}`] : [])),
          author: { '@type': 'Organization', name: SITE_NAME },
          publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: `${SITE_URL}/chim-lac.png` } },
        }}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Trang chủ', path: '/' },
          { name: 'Làng nghề Đại Bái', path: LANG_NGHE_ARTICLE.path },
        ])}
      />
      {children}
    </>
  )
}
