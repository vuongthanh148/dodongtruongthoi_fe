import Link from 'next/link'
import { Container } from '@/components/layout/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { imgUrl } from '@/lib/image'
import { giftOccasions, occasionPaintings } from '@/lib/listing-occasions'
import type { Product } from '@/lib/types'

// "Tranh theo dịp": 2 x 2 cards below lg, four in a row from lg. Each links to /products?occasion=<id> and shows its first
// painting that no earlier card shows, so the pictures follow the CMS.
export function OccasionSection({ products }: { products: Product[] }) {
  const used = new Set<string>()
  const cards = giftOccasions(products).map((o) => {
    const inIt = occasionPaintings(products, o).filter((p) => p.images[0])
    const painting = inIt.find((p) => !used.has(p.id)) ?? inIt[0]
    if (painting) used.add(painting.id)
    return { ...o, image: painting?.images[0].url }
  })
  return (
    <Container>
      <section>
        <SectionTitle title="Tranh theo dịp" />
        <nav aria-label="Tranh theo dịp" className="grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4">
          {cards.map((o) => (
            <Link key={o.id} href={`/products?occasion=${o.id}`} className="dd-card flex min-h-14 min-w-0 items-center gap-[9px] p-1.5 md:min-h-[66px] md:max-lg:gap-3 xl:gap-3">
              {o.image ? (
                <span aria-hidden="true" className="h-[42px] w-[50px] shrink-0 overflow-hidden rounded-[6px] md:max-lg:h-[52px] md:max-lg:w-[72px] xl:h-[52px] xl:w-[72px]">
                  {/* Zoomed in past the frame: at this size only the relief is worth showing. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgUrl(o.image, { w: 400 })} alt="" loading="lazy" decoding="async" className="h-full w-full scale-150 object-cover" />
                </span>
              ) : null}
              <span className="min-w-0">
                <span className="block text-[14px] font-semibold leading-[18px] [text-wrap:balance] md:text-[15px] md:leading-5">{o.label}</span>
                <span className="block truncate text-[13px] leading-[18px] text-[var(--text-muted-strong)] max-md:hidden">{o.meta}</span>
              </span>
            </Link>
          ))}
        </nav>
      </section>
    </Container>
  )
}
