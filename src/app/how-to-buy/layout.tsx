import type { Metadata } from 'next'
import { pageMeta } from '@/lib/seo'
import { SITE_NAME, SITE_URL } from '@/lib/constants'

export const metadata: Metadata = pageMeta({
  title: `Hướng dẫn mua hàng | ${SITE_NAME}`,
  description: 'Các bước đặt mua tranh đồng tại Đồ Đồng Trường Thơi: chọn sản phẩm, tư vấn kích thước, đặt hàng và nhận hàng.',
  path: '/how-to-buy',
  // Sharing picture: a real shop photo.
  image: `${SITE_URL}/craft-detail/coi-nguon-tong-the.jpg`,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
