import type { Metadata } from 'next'
import { pageMeta } from '@/lib/seo'
import { SITE_NAME } from '@/lib/constants'

export const metadata: Metadata = pageMeta({
  title: `Liên hệ và địa chỉ xưởng, showroom | ${SITE_NAME}`,
  description: 'Xưởng và showroom tại làng Đại Bái, Gia Bình, Bắc Ninh. Hotline 0912 015 596, giờ mở cửa 7:30 – 18:00 từ thứ Hai đến Chủ nhật.',
  path: '/lien-he',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
