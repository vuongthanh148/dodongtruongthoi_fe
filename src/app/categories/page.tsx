import type { Metadata } from 'next'
import { SITE_NAME, SITE_URL } from '@/lib/constants'
import { keepLastPage } from '@/lib/keep-last-page'
import { fetchCategories } from '@/lib/storefront-api'
import CategoriesPageClient from './CategoriesPageClient'

export const metadata: Metadata = {
  title: `Danh mục sản phẩm | ${SITE_NAME}`,
  description: 'Danh mục tranh đồng thủ công Đại Bái.',
  alternates: { canonical: `${SITE_URL}/categories` },
}

export default async function CategoriesPage() {
  const categories = await fetchCategories()
  keepLastPage(categories.length === 0, 'Categories')
  return <CategoriesPageClient initialCategories={categories} />
}
