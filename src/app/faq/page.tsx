import Link from 'next/link'
import { ContentPageShell } from '@/components/content/ContentPageShell'
import { FaqAccordion } from '@/components/content/FaqAccordion'
import { PolicyContact } from '@/components/content/PolicyContact'
import { SidePanel, TEXT_LINK, TWO_COLUMNS } from '@/components/content/SidePanel'
import { Container } from '@/components/layout/Container'
import { PageHead } from '@/components/layout/PageHead'
import { CONTENT_PAGE_META, FAQ_COPY, FAQ_ITEMS } from '@/lib/content-data'

export default function FAQPage() {
  return (
    <ContentPageShell topTitle={CONTENT_PAGE_META.faq.topTitle} crumbs={CONTENT_PAGE_META.faq.crumbs}>
      <PageHead title={FAQ_COPY.title} />
      <Container className="w-full pb-8 md:pb-10">
        <div className={TWO_COLUMNS}>
          <FaqAccordion items={FAQ_ITEMS} />
          <SidePanel title="Hỗ trợ" className="md:!gap-2">
            <PolicyContact prefix="Gọi" stack />
            <Link href="/policies" className={TEXT_LINK}>
              Xem chính sách →
            </Link>
          </SidePanel>
        </div>
      </Container>
    </ContentPageShell>
  )
}
