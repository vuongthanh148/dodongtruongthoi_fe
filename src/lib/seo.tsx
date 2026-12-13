import type { Metadata } from 'next'
import { HOTLINE, SHOP_EMAIL, SITE_NAME, SITE_URL, SOCIAL_LINKS, STORES } from '@/lib/constants'

// One place for the site's search/AI-facing facts. Only facts that are on the site or were
// confirmed by the shop. No ratings, reviews, awards or counts live here.

export const SEO_DEFAULT_DESCRIPTION =
  'Tranh đồng, trống đồng, đồ thờ cúng và quà tặng bằng đồng chế tác thủ công tại làng nghề Đại Bái, Bắc Ninh. Giao hàng toàn quốc, tư vấn kích thước theo không gian nhà bạn.'

export function pageMeta(opts: { title: string; description: string; path: string; image?: string }): Metadata {
  const url = `${SITE_URL}${opts.path}`
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      locale: 'vi_VN',
      siteName: SITE_NAME,
      title: opts.title,
      description: opts.description,
      url,
      images: opts.image ? [{ url: opts.image }] : undefined,
    },
  }
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  }
}

export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }
}

// Local business: the workshop and showroom, with the address, phone and hours shown on /lien-he.
export const localBusinessJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${SITE_URL}/#business`,
  name: SITE_NAME,
  url: SITE_URL,
  image: `${SITE_URL}/chim-lac.png`,
  description: SEO_DEFAULT_DESCRIPTION,
  telephone: `+84${HOTLINE.slice(1)}`,
  email: SHOP_EMAIL,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Làng Đại Bái',
    addressLocality: 'Gia Bình',
    addressRegion: 'Bắc Ninh',
    addressCountry: 'VN',
  },
  geo: { '@type': 'GeoCoordinates', latitude: 21.042698987217115, longitude: 106.11652201174334 },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '00:00',
      closes: '23:59',
    },
  ],
  hasMap: STORES[0].mapUrl,
  areaServed: { '@type': 'Country', name: 'Việt Nam' },
  sameAs: Object.values(SOCIAL_LINKS),
}

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}
