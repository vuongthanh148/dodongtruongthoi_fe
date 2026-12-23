import type { Metadata } from 'next'
import { pageMeta } from '@/lib/seo'
import { SITE_NAME, SITE_URL } from '@/lib/constants'

export const metadata: Metadata = pageMeta({
  title: `Liên hệ và địa chỉ xưởng, showroom | ${SITE_NAME}`,
  description: 'Xưởng và showroom tại làng Đại Bái, Gia Bình, Bắc Ninh. Hotline 0912.015.596, mở cửa 24/24 mọi ngày.',
  path: '/contact',
  // Sharing picture: a real shop photo.
  image: `${SITE_URL}/lang-nghe/thuan-buom-xuoi-gio.jpg`,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
