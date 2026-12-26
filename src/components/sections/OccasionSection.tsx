import Link from 'next/link'
import { Container } from '@/components/layout/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { OCCASION_THUMBS } from '@/lib/content-data'
import { giftOccasions } from '@/lib/listing-occasions'
import type { Product } from '@/lib/types'

// The home page renders this twice and CSS picks one: `tiles` (lg and up, right under the trust strip) and `list`
// (below lg, after the paintings). Both read giftOccasions and link to /products?occasion=<id>.
export function OccasionSection({ variant, products }: { variant: 'tiles' | 'list'; products: Product[] }) {
  const occasions = giftOccasions(products)
  if (variant === 'tiles') {
    return (
      <Container className="mt-3 max-lg:hidden">
        <nav aria-label="Quà tặng theo dịp" className="grid grid-cols-4 gap-4">
          {occasions.map((o) => (
            <Link
              key={o.id}
              href={`/products?occasion=${o.id}`}
              className="dd-card flex min-h-14 min-w-0 items-center gap-3 py-0 pl-1.5 pr-2.5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={OCCASION_THUMBS[o.id]} alt="" aria-hidden="true" width={56} height={42} loading="lazy" decoding="async" className="h-[42px] w-14 shrink-0 rounded-[6px] object-cover" />
              <span className="min-w-0">
                <span className="block whitespace-nowrap text-[14px] font-semibold leading-[18px]">{o.label}</span>
                <span className="block whitespace-nowrap text-[12px] leading-4 text-[var(--text-muted-strong)]">{o.meta}</span>
              </span>
            </Link>
          ))}
        </nav>
      </Container>
    )
  }
  return (
    <Container className="lg:hidden">
      <section className="mt-7 md:mt-12">
        <SectionTitle title="Tranh theo dịp" />
        <nav aria-label="Tranh theo dịp" className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
          {occasions.map((o) => (
            <Link
              key={o.id}
              href={`/products?occasion=${o.id}`}
              className="dd-card flex min-h-14 min-w-0 items-center gap-2 p-1.5 text-[14px] font-semibold leading-[18px]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={OCCASION_THUMBS[o.id]} alt="" aria-hidden="true" width={56} height={42} loading="lazy" decoding="async" className="h-[42px] w-[50px] shrink-0 rounded-[6px] object-cover" />
              {o.label}
            </Link>
          ))}
        </nav>
      </section>
    </Container>
  )
}
