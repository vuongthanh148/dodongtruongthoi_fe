import type { Metadata } from 'next'
import { pageMeta } from '@/lib/seo'
import { SITE_NAME } from '@/lib/constants'

export const metadata: Metadata = pageMeta({
  title: `Hướng dẫn mua hàng | ${SITE_NAME}`,
  description: 'Các bước đặt mua tranh đồng, trống đồng, đồ thờ cúng tại Đồ Đồng Trường Thơi: chọn sản phẩm, tư vấn kích thước, đặt hàng và nhận hàng.',
  path: '/huong-dan-mua-hang',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
