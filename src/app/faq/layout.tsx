import type { Metadata } from 'next'
import { SITE_NAME } from '@/lib/constants'
import { FAQ_ITEMS } from '@/lib/content-data'
import { JsonLd, faqJsonLd, pageMeta } from '@/lib/seo'

export const metadata: Metadata = pageMeta({
  title: `Câu hỏi thường gặp về tranh đồng, đồ đồng | ${SITE_NAME}`,
  description: 'Giải đáp về bảo hành, giao hàng, đặt theo yêu cầu, chất liệu đồng, bảo quản, thanh toán và đổi trả.',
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
