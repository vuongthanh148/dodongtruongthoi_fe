import type { Metadata } from 'next'
import { ContentPageShell } from '@/components/content/ContentPageShell'
import { Container } from '@/components/layout/Container'
import { ReadColumn } from '@/components/layout/ReadColumn'
import { SITE_NAME, SITE_URL } from '@/lib/constants'
import {
  PRIVACY_EFFECTIVE_DATE,
  PRIVACY_INTRO,
  PRIVACY_SECTIONS,
  PRIVACY_TITLE,
} from '@/lib/privacy-policy'

export const metadata: Metadata = {
  title: `${PRIVACY_TITLE} | ${SITE_NAME}`,
  description: `${PRIVACY_TITLE} của website dodong.store: dữ liệu thu thập, mục đích sử dụng, lưu trữ và quyền của bạn.`,
  alternates: { canonical: `${SITE_URL}/chinh-sach-bao-mat` },
}

const bodyText = { lineHeight: 1.75, color: 'var(--text-secondary)', textWrap: 'pretty' } as const

export default function PrivacyPolicyPage() {
  return (
    <ContentPageShell
      topTitle={PRIVACY_TITLE}
      crumbs={[{ label: 'Trang chủ', href: '/' }, { label: PRIVACY_TITLE }]}
      withVisit={false}
    >
      <Container className="w-full pb-10 pt-4 md:pb-14 md:pt-6 lg:pb-16 xl:pb-[72px]">
        <ReadColumn>
          <h1
            className="text-[26px] md:text-[30px] lg:text-[34px] xl:text-[36px]"
            style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, lineHeight: 1.15, margin: 0, color: 'var(--text-primary)', textWrap: 'balance' }}
          >
            {PRIVACY_TITLE}
          </h1>
          <p className="mb-0 mt-4 text-[15px] md:text-base" style={bodyText}>
            {PRIVACY_INTRO}
          </p>

          {PRIVACY_SECTIONS.map((section) => (
            <section key={section.heading} className="mt-7 md:mt-8">
              <h2
                className="m-0 text-[19px] md:text-[22px]"
                style={{ fontFamily: 'var(--font-body)', fontWeight: 600, lineHeight: 1.3, color: 'var(--text-primary)' }}
              >
                {section.heading}
              </h2>
              {section.paragraphs?.map((p) => (
                <p key={p} className="mb-0 mt-2.5 text-[15px] md:text-base" style={bodyText}>
                  {p}
                </p>
              ))}
              {section.bullets ? (
                <ul className="m-0 mt-2.5 flex list-disc flex-col gap-2 pl-5 text-[15px] md:text-base" style={bodyText}>
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}

          <p className="mb-0 mt-8 text-sm" style={{ color: 'var(--text-muted)' }}>
            Ngày hiệu lực: {PRIVACY_EFFECTIVE_DATE}
          </p>
        </ReadColumn>
      </Container>
    </ContentPageShell>
  )
}
