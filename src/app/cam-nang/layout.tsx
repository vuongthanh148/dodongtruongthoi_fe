import type { Metadata } from 'next'
import { pageMeta } from '@/lib/seo'
import { SITE_NAME } from '@/lib/constants'

export const metadata: Metadata = pageMeta({
  title: `Cẩm nang tranh đồng, đồ đồng và phong thủy | ${SITE_NAME}`,
  description: 'Bài viết về tranh đồng Cội Nguồn Quê Hương, quà tân gia, quà gửi về quê và làng nghề Đại Bái.',
  path: '/cam-nang',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
