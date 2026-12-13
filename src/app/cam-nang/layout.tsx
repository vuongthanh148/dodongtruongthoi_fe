import type { Metadata } from 'next'
import { pageMeta } from '@/lib/seo'
import { SITE_NAME } from '@/lib/constants'

export const metadata: Metadata = pageMeta({
  title: `Cẩm nang tranh đồng, đồ đồng và phong thủy | ${SITE_NAME}`,
  description: 'Bài viết về cách chọn tranh đồng theo mệnh, bảo quản đồ đồng, đồ thờ cúng và quà tặng bằng đồng từ làng nghề Đại Bái.',
  path: '/cam-nang',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
