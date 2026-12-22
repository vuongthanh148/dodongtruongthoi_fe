'use client'

import Link from 'next/link'
import { Container } from '@/components/layout/Container'
import { CraftSteps } from '@/components/sections/CraftSteps'
import { ContentPageShell } from '@/components/content/ContentPageShell'
import { ArtPiece } from '@/components/ui/ArtPiece'
import { CONTENT_PAGE_META, CRAFT_PAGE_COPY } from '@/lib/content-data'
import { LANG_NGHE_ARTICLE } from '@/lib/craft-village'

const bodyText = {
  fontFamily: 'var(--font-body)',
  fontWeight: 400,
  fontSize: 18,
  lineHeight: 1.75,
  color: 'var(--text-primary)',
  margin: 0,
  textWrap: 'pretty',
} as const

export default function CraftVillagePage() {
  return (
    <ContentPageShell topTitle={CONTENT_PAGE_META.craft.topTitle} crumbs={CONTENT_PAGE_META.craft.crumbs}>
      {/* Full-bleed hero */}
      <div className="relative w-full overflow-hidden h-[320px] md:h-[380px] lg:h-[420px] xl:h-[480px]" style={{ background: 'var(--bg-dark)' }}>
        <ArtPiece bg="bronze" frame="carved" label="" pad={0} aspect="auto" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(0deg, rgba(20,14,9,0.9) 5%, rgba(20,14,9,0.1) 75%)' }}
        />
        <Container className="absolute inset-x-0 bottom-0 flex h-full items-end">
          <div className="max-w-[720px] pb-10 md:pb-14" style={{ color: 'var(--text-on-dark)' }}>
            <h1
              className="mt-2.5 text-[28px] md:text-[40px] lg:text-[44px] xl:text-[52px]"
              style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, lineHeight: 1.1, margin: '10px 0 0', textWrap: 'balance' }}
            >
              {CRAFT_PAGE_COPY.title}
            </h1>
          </div>
        </Container>
      </div>

      <Container className="flex w-full flex-col gap-10 pb-10 pt-10 md:gap-14 md:pb-14 md:pt-14 lg:gap-16 lg:pb-16 lg:pt-16 xl:gap-[72px] xl:pb-[72px] xl:pt-[72px]">
        {/* The article: headings, three of the shop's own photos between sections, internal links. */}
        <article className="mx-auto flex w-full max-w-[760px] flex-col gap-8 md:gap-10">
          <header>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 28, fontWeight: 600, lineHeight: 1.2, margin: 0, textWrap: 'balance' }}>
              {LANG_NGHE_ARTICLE.title}
            </h2>
            {LANG_NGHE_ARTICLE.intro.map((p) => (
              <p key={p} style={{ ...bodyText, marginTop: 16 }}>{p}</p>
            ))}
          </header>
          {LANG_NGHE_ARTICLE.sections.map((section) => (
            <section key={section.id} id={section.id} className="flex flex-col gap-4">
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 24, fontWeight: 600, lineHeight: 1.25, margin: 0 }}>
                {section.heading}
              </h2>
              {section.paragraphs.map((p) => (
                <p key={p} style={bodyText}>{p}</p>
              ))}
              {'links' in section && (
                <ul className="flex flex-col gap-2" style={{ margin: 0, paddingLeft: 20 }}>
                  {section.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'underline' }}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {'image' in section && (
                <figure style={{ margin: '8px 0 0' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={section.image.src}
                    alt={section.image.alt}
                    loading="lazy"
                    style={{ width: '100%', maxWidth: 'narrow' in section.image ? 480 : undefined, height: 'auto', borderRadius: 12, display: 'block' }}
                  />
                  <figcaption style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 8 }}>
                    {section.image.caption} {section.image.credit}
                  </figcaption>
                </figure>
              )}
            </section>
          ))}
          <p style={{ fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic', margin: 0 }}>{LANG_NGHE_ARTICLE.sources}</p>
        </article>

        {/* The 8 steps of making a pressed-relief painting (shared with the home page). */}
        <section className="mx-auto w-full max-w-[1000px]">
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 24, fontWeight: 600, lineHeight: 1.25, margin: 0 }}>Quy trình chế tác</h2>
          <CraftSteps />
        </section>

        {/* Visit CTA */}
        <div className="flex flex-col items-center gap-4 pt-8 text-center md:gap-4" style={{ borderTop: '1px solid var(--border-soft)' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 24, fontWeight: 600, lineHeight: 1.2, marginTop: 8 }}>
            {CRAFT_PAGE_COPY.visitTitle}
          </div>
          <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>{CRAFT_PAGE_COPY.visitMeta}</div>
          <Link
            href="/products"
            className="flex h-[50px] w-full items-center justify-center rounded-[6px] px-[22px] sm:w-auto"
            style={{ background: 'var(--accent)', color: 'var(--primitive-white)', fontFamily: 'var(--font-body)', fontSize: 15, fontWeight: 600, textDecoration: 'none' }}
          >
            {CRAFT_PAGE_COPY.visitCta}
          </Link>
        </div>
      </Container>
    </ContentPageShell>
  )
}
