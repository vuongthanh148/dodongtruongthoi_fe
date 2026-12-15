import type { Metadata } from 'next'
import { SITE_NAME } from '@/lib/constants'

export const metadata: Metadata = { title: `Đặt hàng | ${SITE_NAME}` }

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
