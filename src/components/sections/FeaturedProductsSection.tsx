import { Container } from '@/components/layout/Container'
import { GreetingTile } from '@/components/theme/seasonal/GreetingTile'
import { ProductCard, ProductCardSkeleton } from '@/components/ui/ProductCard'
import { QuickPickTile } from '@/components/ui/QuickPickTile'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { emptyCells } from '@/lib/seasonal'
import type { Product } from '@/lib/types'

const HOME_LIMIT = 11

export function FeaturedProductsSection({ products, loading }: { products: Product[]; loading: boolean }) {
  const shown = products.slice(0, HOME_LIMIT)
  // Seasonal themes: the greeting tile takes the cell(s) left empty after the last product (2 / 3 / 4 columns).
  // Where a column count leaves no empty cell, the usual "Chọn nhanh theo dịp" tile stays. Both are CSS-switched per
  // breakpoint, so the server HTML is right for every width. Other themes render only QuickPickTile, as before.
  const e2 = emptyCells(shown.length, 2)
  const e3 = emptyCells(shown.length, 3)
  const e4 = emptyCells(shown.length, 4)
  // CSS (globals.css, seasonal themes only) hides the quick-pick tile at the column counts where the greeting tile shows.
  const quickCls = ['dd-quick', e2 > 0 && 'dd-quick-h2', e3 > 0 && 'dd-quick-h3', e4 > 0 && 'dd-quick-h4'].filter(Boolean).join(' ')
  return (
    <Container className="mt-3">
      <section>
        <SectionTitle title="Tranh đồng" action={{ label: 'Xem tất cả', href: '/products' }} />
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3 lg:grid-cols-4 lg:gap-4">
          {loading
            ? [0, 1, 2, 3].map((i) => <ProductCardSkeleton key={i} />)
            : shown.map((p) => <ProductCard key={p.id} product={p} />)}
          {!loading && <GreetingTile e2={e2} e3={e3} e4={e4} />}
          <QuickPickTile className={quickCls} />
        </div>
      </section>
    </Container>
  )
}
