import Link from 'next/link'
import { ArticleProductCard } from '@/components/content/ArticleProductCard'
import { ContentPageShell } from '@/components/content/ContentPageShell'
import { SidePanel, TWO_COLUMNS } from '@/components/content/SidePanel'
import { Container } from '@/components/layout/Container'
import { PageHead } from '@/components/layout/PageHead'
import { CraftSteps } from '@/components/sections/CraftSteps'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { CONTENT_PAGE_META, CRAFT_PAGE_COPY } from '@/lib/content-data'
import { LANG_NGHE_ARTICLE } from '@/lib/craft-village'

const BODY = 'm-0 text-[16px] leading-[26px] text-[var(--text-primary)] md:text-[18px] md:leading-[1.7]'
const H2 = 'm-0 text-[18px] font-semibold leading-[1.35] md:text-[24px]'

// The approved article (lib/craft-village.ts) with the shop's own photos, then the 8 steps. There is no workshop
// photo yet, so no empty top frame: the page opens with the text.
export default function CraftVillagePage() {
  return (
    <ContentPageShell topTitle={CONTENT_PAGE_META.craft.topTitle} crumbs={CONTENT_PAGE_META.craft.crumbs}>
      <PageHead title={CRAFT_PAGE_COPY.title} />
      <Container className="flex w-full flex-col gap-8 pb-8 md:gap-10 md:pb-10">
        <div className={TWO_COLUMNS}>
          <article className="flex w-full min-w-0 max-w-[760px] flex-col gap-5 md:gap-9">
            <header className="flex flex-col gap-3 md:gap-4">
              <h2 className="m-0 font-body text-[16px] font-semibold leading-[1.4] text-[var(--text-secondary)] md:text-[20px]">{LANG_NGHE_ARTICLE.title}</h2>
              {LANG_NGHE_ARTICLE.intro.map((p) => (
                <p key={p} className={BODY}>
                  {p}
                </p>
              ))}
              <div className="flex flex-wrap gap-2">
                <Link href="/products" className="dd-btn dd-btn-solid !min-h-12">
                  Xem tranh
                </Link>
                <Link href="/contact" className="dd-btn !min-h-12">
                  Chỉ đường
                </Link>
              </div>
            </header>
            {LANG_NGHE_ARTICLE.sections.map((section) => (
              <section key={section.id} id={section.id} className="flex scroll-mt-[130px] flex-col gap-3 md:gap-4">
                <h2 className={H2}>{section.heading}</h2>
                {section.paragraphs.map((p) => (
                  <p key={p} className={BODY}>
                    {p}
                  </p>
                ))}
                {'links' in section && (
                  <ul className="m-0 flex flex-col pl-5 md:gap-2 text-[16px] md:text-[18px]">
                    {section.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="font-semibold max-md:inline-flex max-md:min-h-11 max-md:items-center text-[var(--accent)] underline">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                {'image' in section && (
                  <figure className="m-0 mt-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={section.image.src}
                      alt={section.image.alt}
                      loading="lazy"
                      className={`block h-auto w-full rounded-lg ${'narrow' in section.image ? 'max-w-[480px]' : ''}`}
                    />
                    <figcaption className="mt-2 text-[14px] text-[var(--text-muted-strong)]">
                      {section.image.caption} {section.image.credit}
                    </figcaption>
                  </figure>
                )}
              </section>
            ))}
            <p className="m-0 text-[14px] italic text-[var(--text-muted-strong)]">{LANG_NGHE_ARTICLE.sources}</p>
          </article>

          {/* Desktop: beside the whole article, so the wide screen is used. Phones and tablets keep the plain article. */}
          <div className="hidden min-w-0 flex-col gap-4 lg:sticky lg:top-[113px] lg:flex">
            <SidePanel title="Mục lục">
              <nav aria-label="Mục lục" className="-my-2 flex flex-col">
                {LANG_NGHE_ARTICLE.sections.map((s) => (
                  <a key={s.id} href={`#${s.id}`} className="flex min-h-11 items-center border-t border-[var(--border-soft)] py-2 leading-[1.4] first:border-t-0 hover:text-[var(--accent)]">
                    {s.heading}
                  </a>
                ))}
              </nav>
            </SidePanel>
            <SidePanel title="Sản phẩm trong bài">
              <ArticleProductCard />
            </SidePanel>
          </div>
        </div>

        <section>
          <SectionTitle title="Quy trình chế tác" />
          <CraftSteps />
        </section>
      </Container>
    </ContentPageShell>
  )
}
