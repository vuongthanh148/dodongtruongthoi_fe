import type { Metadata } from 'next'
import Link from 'next/link'
import { ContentPageShell } from '@/components/content/ContentPageShell'
import { PolicyContact } from '@/components/content/PolicyContact'
import { Container } from '@/components/layout/Container'
import { PageHead } from '@/components/layout/PageHead'
import { SITE_NAME } from '@/lib/constants'
import { PRIVACY_LINK, PUBLISHED_POLICIES, policyPath } from '@/lib/policies'

export const metadata: Metadata = {
  title: `Chính sách giao hàng, bảo hành, thanh toán | ${SITE_NAME}`,
  description: 'Chính sách giao hàng và lắp đặt, bảo hành, thanh toán và bảo mật thông tin của Đồ Đồng Trường Thơi.',
  alternates: { canonical: '/chinh-sach' },
}

export default function PolicyIndexPage() {
  const items = [
    ...PUBLISHED_POLICIES.map((p) => ({ href: policyPath(p.id), title: p.title, summary: p.summary })),
    { href: PRIVACY_LINK.href, title: PRIVACY_LINK.title, summary: 'Thông tin bạn nhập khi đặt hàng.' },
  ]
  return (
    <ContentPageShell topTitle="Chính sách" crumbs={[{ label: 'Trang chủ', href: '/' }, { label: 'Chính sách' }]}>
      <PageHead title="Chính sách" />
      <Container>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {items.map((item) => (
            <Link key={item.href} href={item.href} className="dd-card flex min-h-[72px] items-center justify-between gap-3 p-4">
              <span>
                <span className="block text-[16px] font-semibold leading-snug">{item.title}</span>
                <span className="block text-[14px] text-[var(--text-secondary)]">{item.summary}</span>
              </span>
              <span aria-hidden="true" className="text-[var(--accent)]">→</span>
            </Link>
          ))}
          <div className="dd-card flex flex-col justify-center gap-2 p-4">
            <span className="text-[16px] font-semibold">Còn câu hỏi?</span>
            <PolicyContact />
          </div>
        </div>
      </Container>
    </ContentPageShell>
  )
}
