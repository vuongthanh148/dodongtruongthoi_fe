import { Container } from '@/components/layout/Container'
import { ProductCard, ProductCardSkeleton } from '@/components/ui/ProductCard'
import { QuickPickTile } from '@/components/ui/QuickPickTile'
import { SectionTitle } from '@/components/ui/SectionTitle'
import type { Product } from '@/lib/types'

const HOME_LIMIT = 11

export function FeaturedProductsSection({ products, loading }: { products: Product[]; loading: boolean }) {
  return (
    <Container className="mt-3">
      <section>
        <SectionTitle title="Tranh đồng" action={{ label: 'Xem tất cả', href: '/products' }} />
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3 lg:grid-cols-4 lg:gap-4">
          {loading
            ? [0, 1, 2, 3].map((i) => <ProductCardSkeleton key={i} />)
            : products.slice(0, HOME_LIMIT).map((p) => <ProductCard key={p.id} product={p} />)}
          <QuickPickTile />
        </div>
      </section>
    </Container>
  )
}
