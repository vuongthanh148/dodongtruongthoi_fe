'use client'

import Link from 'next/link'
import { Container } from '@/components/layout/Container'
import { PhoneTrust } from '@/components/sections/TrustStrip'
import { GreetingTile } from '@/components/theme/seasonal/GreetingTile'
import { useSeasonal } from '@/components/theme/seasonal/useSeasonal'
import { PRODUCT_GRID, ProductCard, ProductCardSkeleton } from '@/components/ui/ProductCard'
import { QuickPickTile } from '@/components/ui/QuickPickTile'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { emptyCells } from '@/lib/seasonal'
import type { Product } from '@/lib/types'

// Phone shows 4 paintings, tablet 6, lg and up all of them (CSS only, so the server HTML is right at every width).
// Below lg a "Xem cả N mẫu tranh" button follows; "Xem tất cả" in the title shows from lg only.
const visibleFrom = (i: number) => (i < 4 ? '' : i < 6 ? 'hidden md:block' : 'hidden lg:block')

export function FeaturedProductsSection({ products, loading }: { products: Product[]; loading: boolean }) {
  const art = useSeasonal()
  // lg only: the greeting tile (seasonal themes) or the quick-pick tile (other themes) takes the cells left empty at
  // the end of the 4-column grid.
  const e4 = emptyCells(products.length, 4)
  const cells = loading
    ? [0, 1, 2, 3].map((i) => <ProductCardSkeleton key={i} />)
    : products.map((p, i) => (
        <div key={p.id} className={`min-w-0 [&>*]:h-full ${visibleFrom(i)}`}>
          <ProductCard product={p} />
        </div>
      ))
  return (
    <Container className="mt-2.5 md:mt-8 lg:mt-3">
      <section>
        <SectionTitle title="Tranh đồng" action={{ label: 'Xem tất cả', href: '/products' }} actionClassName="max-lg:hidden" rowClassName="max-md:!min-h-8 max-md:content-center" />
        <div className={PRODUCT_GRID}>
          {cells.slice(0, 2)}
          <PhoneTrust />
          {cells.slice(2)}
          {!loading && art && <GreetingTile e2={0} e3={0} e4={e4} />}
          {!loading && !art && e4 > 0 && <QuickPickTile products={products} span={e4} />}
        </div>
        {!loading && products.length > 0 && (
          <Link href="/products" className="dd-btn mt-4 flex h-11 md:h-12 w-full md:mx-auto md:mt-8 md:w-[320px] lg:hidden">
            Xem cả {products.length} mẫu tranh
          </Link>
        )}
      </section>
    </Container>
  )
}
