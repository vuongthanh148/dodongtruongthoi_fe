'use client'

import Link from 'next/link'
import { notFound, useParams } from 'next/navigation'
import { Container } from '@/components/layout/Container'
import { ContentPageShell } from '@/components/content/ContentPageShell'
import { ArticleImage } from '@/components/content/ArticleImage'
import { ArticleProductCard } from '@/components/content/ArticleProductCard'
import { HangArticleBody } from '@/components/content/HangArticleBody'
import { InlineText } from '@/components/content/InlineText'
import { PolicyContact } from '@/components/content/PolicyContact'
import { PostRowCard } from '@/components/content/PostCard'
import { SidePanel, TEXT_LINK, TWO_COLUMNS } from '@/components/content/SidePanel'
import { IconZalo } from '@/components/icons'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { SOCIAL_LINKS } from '@/lib/constants'
import { BLOG_COPY, BLOG_POSTS, CONTENT_PAGE_META, type BlogSection } from '@/lib/content-data'

// Article text: 17px on phones, 18px from md, line 1.7.
const BODY = 'm-0 text-[16px] leading-[26px] md:text-[18px] md:leading-[1.7]'
const H2 = 'm-0 mb-2 font-body text-[18px] font-semibold leading-[1.4] md:text-[22px]'

function ArticleSection({ section }: { section: BlogSection }) {
  return (
    <section>
      <h2 className={H2}>{section.heading}</h2>
      <div className="flex flex-col gap-3 md:gap-4">
        {section.paragraphs.map((para, i) => (
          <p key={i} className={`${BODY} text-[var(--text-secondary)]`}>
            <InlineText text={para} />
          </p>
        ))}
        {section.links ? (
          <ul className="m-0 flex flex-col pl-5 md:gap-2">
            {section.links.map((l) => (
              <li key={l.href} className="text-[16px] md:text-[18px]">
                <Link href={l.href} className="font-semibold max-md:inline-flex max-md:min-h-11 max-md:items-center text-[var(--accent)] underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        {section.image ? (
          <figure className="m-0">
            <ArticleImage src={section.image.src} alt={section.image.alt} className="rounded-lg" />
            <figcaption className="mt-2 text-[14px] text-[var(--text-muted-strong)]">{section.image.caption}</figcaption>
          </figure>
        ) : null}
      </div>
    </section>
  )
}

export default function BlogArticlePage() {
  const params = useParams<{ id: string }>()
  const post = BLOG_POSTS.find((p) => p.id === params.id)

  if (!post) {
    notFound()
  }

  const related = BLOG_POSTS.filter((p) => p.id !== post.id).slice(0, 3)
  const crumbs = [CONTENT_PAGE_META.article.crumbs[0], { label: 'Cẩm nang', href: '/guides' }, { label: post.tag }]
  const infoRows = [
    { label: BLOG_COPY.infoCategory, value: post.tag },
    { label: BLOG_COPY.infoDate, value: post.date },
    { label: BLOG_COPY.infoReadTime, value: BLOG_COPY.readTime(post.readMinutes) },
    ...(post.table?.rows ?? []),
  ]

  return (
    <ContentPageShell topTitle={CONTENT_PAGE_META.article.topTitle} crumbs={crumbs} onBack={() => window.history.back()}>
      <Container className="w-full pb-8 md:pb-10">
        <div className={TWO_COLUMNS}>
          <article className="flex min-w-0 max-w-[760px] flex-col gap-5 md:gap-9">
            <header>
              <div className="flex flex-wrap items-center gap-x-3 text-[14px] text-[var(--text-muted-strong)]">
                <span className="font-semibold text-[var(--accent)]">{post.tag}</span>
                <span>{post.date}</span>
                <span>{BLOG_COPY.readTime(post.readMinutes)}</span>
              </div>
              <h1 className="m-0 mt-1 text-[22px] font-semibold leading-[1.3] md:text-[32px] md:leading-[1.35]">{post.title}</h1>
            </header>

            {post.custom === 'how-to-hang' ? (
              <HangArticleBody />
            ) : (
              <>
                <div className="overflow-hidden rounded-lg border border-[var(--border-gold)]">
                  <ArticleImage src={post.heroImage?.src} alt={post.heroImage?.alt ?? post.title} eager />
                </div>
                <div className="flex flex-col gap-3 md:gap-4">
                  {post.body.intro.split('\n\n').map((para, i) => (
                    <p key={i} className={`${BODY} text-[var(--text-primary)]`}>
                      {para}
                    </p>
                  ))}
                </div>
                {post.body.sections.map((section) => (
                  <ArticleSection key={section.heading} section={section} />
                ))}
                {post.faq ? (
                  <section>
                    <h2 className={H2}>Câu hỏi thường gặp</h2>
                    {post.faq.map((item) => (
                      <div key={item.q}>
                        <h3 className="m-0 mb-1 mt-4 font-body text-[16px] md:text-[18px] font-semibold leading-[1.4]">{item.q}</h3>
                        <p className={`${BODY} text-[var(--text-secondary)]`}>{item.a}</p>
                      </div>
                    ))}
                  </section>
                ) : null}
                {post.body.sectionsAfterFaq?.map((section) => (
                  <ArticleSection key={section.heading} section={section} />
                ))}
                {post.body.note ? <p className="m-0 text-[14px] italic leading-[1.7] text-[var(--text-muted-strong)]">{post.body.note}</p> : null}
              </>
            )}

            <section aria-label={post.table?.title ?? BLOG_COPY.infoTitle} className="dd-card p-4 md:p-5">
              <h2 className="m-0 mb-2 font-body text-body font-semibold text-[var(--bronze)]">{post.table?.title ?? BLOG_COPY.infoTitle}</h2>
              {infoRows.map((row, i) => (
                <div key={`${row.label}-${i}`} className="flex items-baseline justify-between gap-3 border-t border-[var(--border-soft)] py-2 text-body md:py-2.5">
                  <span className="font-semibold">{row.label}</span>
                  <span className="text-right text-[var(--text-secondary)]">{row.value}</span>
                </div>
              ))}
            </section>

            {post.custom ? null : (
              <div className="flex flex-col items-stretch gap-3 rounded-lg bg-[var(--bg-surface-alt)] p-4 sm:flex-row sm:items-center sm:justify-between md:p-6">
                <div>
                  <div className="font-body text-[16px] md:text-[18px] font-semibold">{BLOG_COPY.zaloTitle}</div>
                  <div className="mt-1 text-body text-[var(--text-secondary)]">{BLOG_COPY.zaloBody}</div>
                </div>
                <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" className="dd-btn dd-btn-solid !min-h-12 shrink-0">
                  <IconZalo size={18} /> {BLOG_COPY.zaloCta}
                </a>
              </div>
            )}
          </article>

          <SidePanel title="Sản phẩm trong bài">
            {/* Tablet only: the card on the left, the contacts on the right. */}
            <div className="flex flex-col gap-2 md:gap-4 md:max-lg:grid md:max-lg:grid-cols-[280px_minmax(0,1fr)] md:max-lg:items-center md:max-lg:gap-6">
              <ArticleProductCard />
              <div className="flex flex-col items-start gap-2 max-md:items-stretch md:gap-4">
                <PolicyContact prefix="Gọi" stack />
                <Link href="/guides" className={TEXT_LINK}>
                  Xem bài khác →
                </Link>
              </div>
            </div>
          </SidePanel>
        </div>

        {related.length > 0 ? (
          <section className="mt-8 md:mt-10">
            <SectionTitle title={BLOG_COPY.relatedTitle} />
            <div className="grid grid-cols-1 gap-3 md:gap-4 lg:grid-cols-3 lg:gap-4">
              {related.map((r) => (
                <PostRowCard key={r.id} post={r} />
              ))}
            </div>
          </section>
        ) : null}
      </Container>
    </ContentPageShell>
  )
}
