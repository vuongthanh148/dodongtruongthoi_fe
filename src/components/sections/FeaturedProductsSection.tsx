'use client'

import Link from 'next/link'
import { Container } from '@/components/layout/Container'
import { GreetingTile } from '@/components/theme/seasonal/GreetingTile'
import { useSeasonal } from '@/components/theme/seasonal/useSeasonal'
import { PRODUCT_GRID, ProductCard, ProductCardSkeleton } from '@/components/ui/ProductCard'
import { QuickPickTile } from '@/components/ui/QuickPickTile'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { emptyCells } from '@/lib/seasonal'
import type { Product } from '@/lib/types'

// How many paintings the home page shows; the rest are on /products. Below lg (2 or 3 columns) and from lg (4 columns).
const SHOWN_SMALL = 6
const SHOWN_LARGE = 8

// The paintings, in one unbroken run: nothing may sit between two paintings, or between them and the "see all" button.
// CSS alone hides the last ones below lg, so the server HTML is right at every width.
export function FeaturedProductsSection({ products, loading }: { products: Product[]; loading: boolean }) {
  const art = useSeasonal()
  const shown = products.slice(0, SHOWN_LARGE)
  // The number always comes from the catalogue. Never type it.
  const seeAll = `Xem tất cả ${products.length} mẫu tranh`
  // lg only, after the last painting: the greeting tile (seasonal themes) or the quick-pick tile (other themes) fills the
  // cells that the shown paintings leave empty. A full grid has neither.
  const e4 = emptyCells(shown.length, 4)
  return (
    <Container>
      <section>
        <SectionTitle title="Tranh đồng" action={products.length > 0 ? { label: seeAll, href: '/products' } : undefined} actionClassName="max-lg:hidden" />
        <div data-paintings="" className={`${PRODUCT_GRID} md:max-lg:!gap-y-6 lg:[&_.dd-pcard>:first-child]:aspect-[19/10]`}>
          {loading
            ? [0, 1, 2, 3].map((i) => <ProductCardSkeleton key={i} />)
            : shown.map((p, i) => (
                <div key={p.id} data-painting="" className={`min-w-0 [&>*]:h-full ${i < SHOWN_SMALL ? '' : 'hidden lg:block'}`}>
                  <ProductCard product={p} />
                </div>
              ))}
          {!loading && art && <GreetingTile e2={0} e3={0} e4={e4} />}
          {!loading && !art && e4 > 0 && <QuickPickTile products={products} span={e4} />}
        </div>
        {!loading && products.length > 0 && (
          <Link href="/products" className="dd-btn mt-5 flex !h-12 w-full md:mx-auto md:mt-6 md:w-[320px] lg:hidden">
            {seeAll}
          </Link>
        )}
      </section>
    </Container>
  )
}
