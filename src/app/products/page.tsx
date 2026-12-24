import type { Metadata } from 'next'
import { SITE_NAME, SITE_URL } from '@/lib/constants'
import { keepLastPage } from '@/lib/keep-last-page'
import { fetchProductList } from '@/lib/product-list'
import { fetchCategories } from '@/lib/storefront-api'
import { ProductsPageClient } from './ProductsPageClient'

export const metadata: Metadata = {
  title: `Sản phẩm | ${SITE_NAME}`,
  description: 'Các mẫu tranh đồng thủ công Đại Bái: Cội Nguồn Quê Hương, Mã Đáo Thành Công, Thuận Buồm Xuôi Gió, Ngọc Đường Phú Quý, Bữa Tiệc Ly, Vinh Quy Bái Tổ, Ngọc Đường Phú Quý nền đen.',
  alternates: { canonical: `${SITE_URL}/products` },
}

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([
    fetchProductList(),
    fetchCategories(),
  ])
  keepLastPage(products.length === 0, 'Product list')

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: products.slice(0, 50).map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${SITE_URL}/products/${product.id}`,
      name: product.title,
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <ProductsPageClient initialProducts={products} initialCategories={categories} />
    </>
  )
}
