import Link from 'next/link'
import { ContentPageShell } from '@/components/content/ContentPageShell'
import { PolicyContact } from '@/components/content/PolicyContact'
import { LINK_ROW, SidePanel, TEXT_LINK, TWO_COLUMNS } from '@/components/content/SidePanel'
import { Container } from '@/components/layout/Container'
import { PageHead } from '@/components/layout/PageHead'
import { CONTENT_PAGE_META, GUIDE_COPY, GUIDE_STEPS } from '@/lib/content-data'

// Five steps, copied from GuidePage in the approved design. No HowTo data: the page never had any.
export default function BuyGuidePage() {
  return (
    <ContentPageShell topTitle={CONTENT_PAGE_META.guide.topTitle} crumbs={CONTENT_PAGE_META.guide.crumbs}>
      <PageHead title={GUIDE_COPY.title} />
      <Container className="w-full pb-8 md:pb-10">
        <div className={TWO_COLUMNS}>
          <ol className="dd-card m-0 list-none px-3 py-1 md:px-4">
            {GUIDE_STEPS.map((step, i) => (
              <li key={step.title} className={`grid grid-cols-[32px_minmax(0,1fr)] gap-3 py-2 md:py-3 ${i ? 'border-t border-[var(--border-soft)]' : ''}`}>
                <b
                  aria-hidden="true"
                  className="grid h-8 w-8 place-items-center rounded-full bg-[var(--accent)] text-body text-[var(--on-accent,#fffdf7)]"
                >
                  {i + 1}
                </b>
                <span>
                  <h2 className="m-0 font-body text-body font-semibold leading-snug">{step.title}</h2>
                  <p className="m-0 text-body leading-[1.6] text-[var(--text-secondary)]">{step.body}</p>
                </span>
              </li>
            ))}
          </ol>
          <SidePanel title="Đặt hàng qua điện thoại" className="md:!gap-2">
            <PolicyContact prefix="Gọi" stack />
            <div className={LINK_ROW}>
              <Link href="/products" className={TEXT_LINK}>
                Xem tranh →
              </Link>
              <Link href="/policies/payment" className={TEXT_LINK}>
                Cách thanh toán →
              </Link>
            </div>
          </SidePanel>
        </div>
      </Container>
    </ContentPageShell>
  )
}
