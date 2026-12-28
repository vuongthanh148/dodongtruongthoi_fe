import Image from 'next/image'
import { SectionTitle } from '@/components/ui/SectionTitle'
import type { ProductStory } from '@/lib/product-story'

interface ProductStoryProps {
  title: string
  /** Written description for this painting, when there is one. */
  story?: ProductStory
  /** The CMS text, used when there is no story. */
  description: string
  meaning: string
  places: string[]
  /** 'Đọc bài' link, for paintings with a related guide. */
  articleHref?: string
  /** Long server-rendered text (lib/product-seo.ts), folded under the description. */
  seoContent?: React.ReactNode
  /** Painting name in the fold label. */
  seoName?: string
}

const LEAD = 'm-0 text-[16px] md:text-[17px] leading-[26px] md:leading-[29px] text-[var(--text-primary)]'

// "Mô tả sản phẩm": the lead, then the meaning of each image. Only data, so it renders on the server.
export function ProductStoryBlock({ title, story, description, meaning, places, articleHref, seoContent, seoName }: ProductStoryProps) {
  const pictures = story ? story.parts.every((p) => p.picture) : false
  return (
    <section>
      <SectionTitle title="Mô tả sản phẩm" action={articleHref ? { label: 'Đọc bài', href: articleHref } : undefined} />
      {story ? (
        <>
          <div className="grid max-w-[720px] gap-2.5 md:gap-3.5">
            {story.lead.map((text) => (
              <p key={text} className={LEAD}>
                {text}
              </p>
            ))}
          </div>
          <h3 className="mt-5 mb-2.5 md:mt-7 md:mb-3.5 text-[17px] md:text-[19px] font-semibold leading-[26px]">Ý nghĩa hình ảnh</h3>
          <dl
            className={`m-0 grid ${
              pictures
                ? 'grid-cols-2 gap-x-3 gap-y-3.5 md:gap-x-5 md:gap-y-7'
                : 'grid-cols-1 gap-y-3.5 md:grid-cols-2 md:gap-x-8 md:gap-y-[18px]'
            }`}
          >
            {story.parts.map((part) => (
              <div key={part.name} className="min-w-0">
                {part.picture ? (
                  <div className="relative h-24 overflow-hidden rounded-[8px] bg-[var(--bg-surface-alt)] md:h-[210px]">
                    <Image src={part.picture} alt={`${part.name}, tranh ${title}`} fill sizes="(min-width: 1024px) 400px, 50vw" className="object-cover" />
                  </div>
                ) : null}
                <dt className={`${part.picture ? 'mt-2.5' : ''} text-[16px] md:text-[17px] font-semibold leading-[24px]`}>{part.name}</dt>
                <dd className="m-0 mt-0.5 text-[14px] leading-[21px] md:text-[16px] md:leading-[25px] text-[var(--text-secondary)]">{part.meaning}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <div className="grid max-w-[720px] gap-2.5 md:gap-3.5">
          {description ? <p className={LEAD}>{description}</p> : null}
          {meaning ? (
            <>
              <h3 className="m-0 mt-3.5 text-[17px] md:text-[19px] font-semibold leading-[26px]">Ý nghĩa</h3>
              <p className={LEAD}>{meaning}</p>
            </>
          ) : null}
          {places.length > 0 ? (
            <ul className="m-0 grid list-none gap-2 p-0 text-body leading-[24px] text-[var(--text-secondary)]">
              {places.map((place) => (
                <li key={place} className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="h-[5px] w-[5px] shrink-0 rounded-full bg-[var(--bronze)]" />
                  {place}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      )}
      {seoContent ? (
        <details className="mt-6 rounded-[8px] border border-[var(--border)] bg-[var(--bg-card)]">
          <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 px-3 text-body font-semibold text-[var(--accent)]">
            Xem thêm về tranh {seoName}
            <span aria-hidden="true">+</span>
          </summary>
          <div className="px-3 pt-1 pb-4">{seoContent}</div>
        </details>
      ) : null}
    </section>
  )
}
