import type { Metadata } from 'next'
import { pageMeta } from '@/lib/seo'
import { SITE_NAME } from '@/lib/constants'

export const metadata: Metadata = pageMeta({
  title: `Làng nghề đúc đồng Đại Bái, Bắc Ninh | ${SITE_NAME}`,
  description: 'Câu chuyện làng nghề đúc đồng Đại Bái (Gia Bình, Bắc Ninh) và quy trình chế tác tranh đồng, trống đồng, đồ thờ cúng thủ công tại xưởng.',
  path: '/lang-nghe',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
