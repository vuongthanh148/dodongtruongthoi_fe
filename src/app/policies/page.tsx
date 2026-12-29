import type { Metadata } from 'next'
import Link from 'next/link'
import { ContentPageShell } from '@/components/content/ContentPageShell'
import { PolicyContact } from '@/components/content/PolicyContact'
import { Container } from '@/components/layout/Container'
import { PageHead } from '@/components/layout/PageHead'
import { SITE_NAME } from '@/lib/constants'
import { POLICY_CARDS } from '@/lib/policies'

export const metadata: Metadata = {
  title: `Chính sách giao hàng, bảo hành, thanh toán | ${SITE_NAME}`,
  description: 'Chính sách giao hàng và lắp đặt, bảo hành, thanh toán và bảo mật thông tin của Đồ Đồng Trường Thơi.',
  alternates: { canonical: '/policies' },
}

// The support card takes every cell the policy cards leave in the last row, or a row of its own when that row is full.
// Literal class names so Tailwind sees them; index = policy cards in the last row (2 columns from md, 3 from lg).
const SPAN_2 = ['md:col-span-2', 'md:col-span-1']
const SPAN_3 = ['lg:col-span-3', 'lg:col-span-2', 'lg:col-span-1']

export default function PolicyIndexPage() {
  return (
    <ContentPageShell topTitle="Chính sách" crumbs={[{ label: 'Trang chủ', href: '/' }, { label: 'Chính sách' }]}>
      <PageHead title="Chính sách" />
      <Container className="pb-8 md:pb-10">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {POLICY_CARDS.map((item) => (
            <Link key={item.href} href={item.href} className="dd-card flex min-h-[60px] items-center justify-between gap-3 px-3 py-2.5 md:min-h-[72px] md:p-4">
              <span>
                <span className="block font-body text-[16px] md:text-[18px] font-semibold leading-snug">{item.title}</span>
                <span className="block text-body leading-[1.5] text-[var(--text-secondary)]">{item.summary}</span>
              </span>
              <span aria-hidden="true" className="text-[var(--accent)]">→</span>
            </Link>
          ))}
          <div className={`dd-card flex flex-col flex-wrap justify-center gap-2 p-4 md:flex-row md:items-center md:justify-between ${SPAN_2[POLICY_CARDS.length % 2]} ${SPAN_3[POLICY_CARDS.length % 3]}`}>
            <h2 className="m-0 font-body text-[16px] md:text-[18px] font-semibold">Hỗ trợ</h2>
            <PolicyContact prefix="Gọi" />
          </div>
        </div>
      </Container>
    </ContentPageShell>
  )
}
