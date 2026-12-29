import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ContentPageShell } from '@/components/content/ContentPageShell'
import { PolicyContact } from '@/components/content/PolicyContact'
import { LINK_ROW, SidePanel, TEXT_LINK } from '@/components/content/SidePanel'
import { Container } from '@/components/layout/Container'
import { PageHead } from '@/components/layout/PageHead'
import { SITE_NAME } from '@/lib/constants'
import { POLICY_CARDS, PUBLISHED_POLICIES, policyPath } from '@/lib/policies'

type Props = { params: Promise<{ id: string }> }

// Only published policies exist; hidden ones (lib/policies.ts) return 404.
export const dynamicParams = false

export function generateStaticParams() {
  return PUBLISHED_POLICIES.map((p) => ({ id: p.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const policy = PUBLISHED_POLICIES.find((p) => p.id === id)
  return policy ? { title: `${policy.title} | ${SITE_NAME}`, description: policy.summary, alternates: { canonical: policyPath(policy.id) } } : {}
}

export default async function PolicyPage({ params }: Props) {
  const { id } = await params
  const policy = PUBLISHED_POLICIES.find((p) => p.id === id)
  if (!policy) notFound()

  return (
    <ContentPageShell
      topTitle={policy.title}
      crumbs={[{ label: 'Trang chủ', href: '/' }, { label: 'Chính sách', href: '/policies' }, { label: policy.title }]}
    >
      <PageHead title={policy.title} />
      <Container className="pb-8 md:pb-10">
        <nav aria-label="Các chính sách" className="mb-3 flex flex-wrap gap-2 md:mb-4">
          {POLICY_CARDS.map((l) => {
            const current = l.href === policyPath(policy.id)
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={current ? 'page' : undefined}
                className={`inline-flex min-h-11 items-center rounded-full border px-3 text-[14px] md:px-4 font-semibold ${
                  current
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent,#fffdf7)]'
                    : 'border-[var(--border-control)] bg-[var(--bg-card)]'
                }`}
              >
                {current ? '✓ ' : ''}
                {l.title}
              </Link>
            )
          })}
        </nav>
        <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-6">
          <section className="dd-card flex min-w-0 flex-col gap-2.5 p-3 md:gap-3 md:p-5">
            {policy.blocks.map((b, i) => (
              <div key={b.title} className={i ? 'border-t border-[var(--border-soft)] pt-3' : ''}>
                <h2 className="m-0 mb-1 font-body text-[16px] md:text-[18px] font-semibold leading-snug">{b.title}</h2>
                <p className="m-0 text-body leading-[1.6] text-[var(--text-secondary)]">{b.body}</p>
              </div>
            ))}
          </section>
          <SidePanel title="Hỗ trợ" className="md:!gap-2">
            <PolicyContact prefix="Gọi" stack />
            <div className={LINK_ROW}>
              <Link href="/faq" className={TEXT_LINK}>
                Câu hỏi thường gặp →
              </Link>
              <Link href="/orders" className={TEXT_LINK}>
                Tra cứu đơn hàng →
              </Link>
            </div>
          </SidePanel>
        </div>
      </Container>
    </ContentPageShell>
  )
}
