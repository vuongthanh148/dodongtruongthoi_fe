import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SITE_NAME, SITE_URL } from '@/lib/constants'
import { ProductSeoContent } from '@/components/product/ProductSeoContent'
import { OPTION_KEY } from '@/lib/pdp-options'
import { pdpFaq, uniqueFaq } from '@/lib/pdp-faq'
import { PRODUCT_SEO } from '@/lib/product-seo'
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from '@/lib/seo'
import { fetchProductList, loadProductPage } from '@/lib/product-list'
import { ProductDetailClient } from './ProductDetailClient'

// Build the known paintings ahead; new ones are made on first visit. An empty list (backend asleep) still builds.
export async function generateStaticParams() {
  return (await fetchProductList()).map((p) => ({ id: p.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const product = await loadProductPage(id)
  if (!product) return {}

  const image = product.images[0]?.url
  const seo = PRODUCT_SEO[id]?.seo
  if (seo) {
    return {
      title: seo.seoTitle,
      description: seo.metaDescription,
      alternates: { canonical: `${SITE_URL}/products/${id}` },
      openGraph: {
        title: seo.seoTitle,
        description: seo.metaDescription,
        images: image ? [{ url: image }] : undefined,
      },
    }
  }
  return {
    title: `${product.title} | ${SITE_NAME}`,
    description: product.description.slice(0, 160) || product.subtitle,
    alternates: { canonical: `${SITE_URL}/products/${id}` },
    openGraph: {
      title: product.title,
      description: product.description.slice(0, 200),
      images: image ? [{ url: image }] : undefined,
    },
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const product = await loadProductPage(id)
  if (!product) notFound()

  const entry = PRODUCT_SEO[id]
  const price = product.discountPrice ?? product.price
  const faq = uniqueFaq(
    pdpFaq(product.variantOptions.some((o) => o.key === OPTION_KEY.grade)),
    entry ? [...entry.seo.faq] : []
  )
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description,
    image: product.images.map((image) => image.url),
    brand: { '@type': 'Brand', name: SITE_NAME },
    offers: {
      '@type': 'Offer',
      seller: { '@type': 'Organization', name: SITE_NAME },
      priceCurrency: 'VND',
      price,
      availability: 'https://schema.org/InStock',
      url: `${SITE_URL}/products/${id}`,
    },
    ...(product.reviewCount > 0 && product.rating > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          },
        }
      : {}),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Trang chủ', path: '/' },
          { name: 'Sản phẩm', path: '/products' },
          { name: product.title, path: `/products/${id}` },
        ])}
      />
      {/* One FAQPage with every question visible on the page: the shared list, plus the ones inside the painting's long text. */}
      <JsonLd data={faqJsonLd(faq)} />
      <ProductDetailClient
        productId={id}
        initialProduct={product}
        seoContent={entry ? <ProductSeoContent seo={entry.seo} links={entry.links} /> : undefined}
        seoName={entry?.seo.shortName}
        articleHref={entry?.articleHref}
      />
    </>
  )
}
