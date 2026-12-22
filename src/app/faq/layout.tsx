import type { Metadata } from 'next'
import { SITE_NAME } from '@/lib/constants'
import { FAQ_ITEMS } from '@/lib/content-data'
import { SHOW_ENGRAVE } from '@/lib/features'
import { JsonLd, faqJsonLd, pageMeta } from '@/lib/seo'

export const metadata: Metadata = pageMeta({
  title: `Câu hỏi thường gặp về tranh đồng, đồ đồng | ${SITE_NAME}`,
  description: SHOW_ENGRAVE
    ? 'Giải đáp về bảo hành, giao hàng, khắc tên khắc logo, kích thước riêng, chất liệu đồng, bảo quản và thanh toán.'
    : 'Giải đáp về bảo hành, giao hàng, lắp đặt, kích thước riêng, chất liệu đồng, bảo quản và thanh toán.',
  path: '/faq',
})

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={faqJsonLd(FAQ_ITEMS)} />
      {children}
    </>
  )
}
