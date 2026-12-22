'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { IconHeart } from '@/components/icons'
import { CardSkeletonGrid, PANEL_ACTIONS, StatePanel } from '@/components/listing/StatePanel'
import { PageHead } from '@/components/layout/PageHead'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Footer } from '@/components/layout/Footer'
import { DeskHeader } from '@/components/layout/Header'
import { MenuDrawer } from '@/components/layout/MenuDrawer'
import { TopBar } from '@/components/layout/TopBar'
import { SavedSync } from '@/components/saved/SavedSync'
import { Container } from '@/components/layout/Container'
import { PRODUCT_GRID, ProductCard } from '@/components/ui/ProductCard'
import { SAVED_COPY } from '@/lib/content-data'
import { variantSale } from '@/lib/campaign-price'
import { productPath } from '@/lib/product-links'
import { variantPrice } from '@/lib/sku'
import { pickVariantImage } from '@/lib/image'
import { getSavedProducts, setSavedProducts, toggleSavedProduct, upsertCartItem } from '@/lib/storage'
import { fetchProduct } from '@/lib/storefront-api'
import { useCampaigns } from '@/lib/use-campaigns'
import type { Product, SavedProductVariant } from '@/lib/types'

type SavedEntry = { product: Product; variant: SavedProductVariant }

export default function SavedPage() {
  const router = useRouter()
  const { data: campaigns = [] } = useCampaigns()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [savedVariants, setSavedVariants] = useState<SavedProductVariant[]>([])
  const [entries, setEntries] = useState<SavedEntry[]>([])
  const [productsLoading, setProductsLoading] = useState(true)

  // Read the device list after mount so server and client render the same first frame.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSavedVariants(getSavedProducts())
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    let cancelled = false
    queueMicrotask(async () => {
      const found = await Promise.all(
        savedVariants.map(async (variant) => {
          const product = await fetchProduct(variant.productId)
          return product ? { product, variant } : null
        })
      )
      if (cancelled) return
      setEntries(found.filter((e): e is SavedEntry => e !== null))
      setProductsLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [savedVariants, loaded])

  // Exact price of the saved variant, or null when that combination is no longer sold.
  function unitPrice({ product, variant }: SavedEntry): number | null {
    const size = product.sizes.find((s) => s.id === variant.sizeId) ?? product.sizes[0]
    const base = variantPrice(product, size?.code, variant.attrs ?? {})
    return base === null ? null : variantSale(base, product, campaigns).price
  }

  function addAllToCart() {
    entries.forEach((entry) => {
      const { product, variant } = entry
      const size = product.sizes.find((s) => s.id === variant.sizeId) ?? product.sizes[0]
      const price = unitPrice(entry)
      if (price === null) return
      upsertCartItem({
        productId: product.id,
        productTitle: product.title,
        sizeId: variant.sizeId,
        sizeLabel: size?.name,
        selectedAttrs: variant.attrs ?? {},
        quantity: 1,
        unitPrice: price,
        variantImageUrl: (pickVariantImage(product.images, variant.attrs ?? {}) ?? product.images[0])?.url,
      })
    })
  }

  function removeSaved(productId: string) {
    const current = savedVariants.find((v) => v.productId === productId)
    if (!current) return
    setSavedVariants(toggleSavedProduct(productId, current.attrs, current.sizeId))
  }

  const count = entries.length
  const showEmpty = loaded && !productsLoading && count === 0 && savedVariants.length === 0

  return (
    <div className="paper dd-page flex min-h-screen flex-col" style={{ backgroundColor: 'var(--bg-page)' }}>
      <DeskHeader />
      <TopBar title={SAVED_COPY.title} onMenu={() => setIsMenuOpen(true)} />
      <MenuDrawer open={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      <Breadcrumbs items={[{ label: 'Trang chủ', href: '/' }, { label: SAVED_COPY.title }]} />

      <PageHead
        title={SAVED_COPY.title}
        intro={loaded ? `${savedVariants.length} ${SAVED_COPY.countSuffix} · ${SAVED_COPY.deviceNote}` : undefined}
      />

      <Container className="flex-1">
        <div className="mb-4">
          <SavedSync localVariants={savedVariants} onMerged={(list) => {
            setSavedProducts(list)
            setSavedVariants(list)
          }} />
        </div>

        {count > 0 && (
          <div className="mb-4">
            <button type="button" onClick={addAllToCart} className="dd-btn dd-btn-solid">
              {SAVED_COPY.addAll}
            </button>
          </div>
        )}

        {!loaded || productsLoading ? (
          <CardSkeletonGrid />
        ) : showEmpty ? (
          <StatePanel title="Chưa có sản phẩm đã lưu" text="Bấm hình trái tim để lưu sản phẩm.">
            <div className={PANEL_ACTIONS}>
              <Link href="/products" className="dd-btn dd-btn-solid">
                Xem tranh
              </Link>
            </div>
          </StatePanel>
        ) : (
          <div className={PRODUCT_GRID}>
            {entries.map(({ product, variant }) => (
              <div key={product.id} className="relative">
                <ProductCard
                  product={{ ...product, defaultVariant: { ...product.defaultVariant, ...(variant.attrs ?? {}) } }}
                  onOpen={() => router.push(productPath(product.id, { sizeId: variant.sizeId, attrs: variant.attrs }))}
                />
                <button
                  type="button"
                  onClick={() => removeSaved(product.id)}
                  aria-label={`${SAVED_COPY.remove} ${product.title}`}
                  className="absolute top-2 right-2 z-10 grid h-11 w-11 place-items-center rounded-full border border-[var(--border-control)] bg-[var(--bg-card)] text-[var(--accent)]"
                >
                  <IconHeart size={16} color="currentColor" filled />
                </button>
              </div>
            ))}
          </div>
        )}
      </Container>

      <Footer />
    </div>
  )
}
