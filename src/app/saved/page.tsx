'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { IconHeart } from '@/components/icons'
import { CardSkeletonGrid, PANEL_ACTIONS, StatePanel } from '@/components/listing/StatePanel'
import { PaintingSuggestions } from '@/components/listing/PaintingSuggestions'
import { PageHead } from '@/components/layout/PageHead'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Footer } from '@/components/layout/Footer'
import { DeskHeader } from '@/components/layout/Header'
import { MenuDrawer } from '@/components/layout/MenuDrawer'
import { TopBar } from '@/components/layout/TopBar'
import { SavedSync } from '@/components/saved/SavedSync'
import { Container } from '@/components/layout/Container'
import { PRODUCT_GRID, ProductCard } from '@/components/ui/ProductCard'
import { Roll } from '@/components/ui/Roll'
import { Skeleton } from '@/components/ui/Skeleton'
import { StorageAlert } from '@/components/ui/StorageAlert'
import { UndoBar, type UndoState } from '@/components/ui/UndoBar'
import { FEEDBACK_COPY, SAVED_COPY } from '@/lib/content-data'
import { SHOW_SAVED_SYNC } from '@/lib/features'
import { shortTitle } from '@/lib/short-title'
import { useMounted, useSaved } from '@/lib/use-stored'
import { useListMotion } from '@/lib/use-list-motion'
import { variantSale } from '@/lib/campaign-price'
import { productPath } from '@/lib/product-links'
import { variantPrice } from '@/lib/sku'
import { pickVariantImage } from '@/lib/image'
import { getSavedProducts, removeSavedProduct, restoreSavedProduct, setSavedProducts, upsertCartItem } from '@/lib/storage'
import { fetchProduct } from '@/lib/storefront-api'
import { useCampaigns } from '@/lib/use-campaigns'
import type { Product, SavedProductVariant } from '@/lib/types'

type SavedEntry = { product: Product; variant: SavedProductVariant }

export default function SavedPage() {
  const router = useRouter()
  const { data: campaigns = [] } = useCampaigns()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const loaded = useMounted()
  // The saved list is read from storage. Products already loaded stay in `catalog`, so removing a painting
  // does not refetch the others and undo shows it again at once. undefined = not fetched yet, null = not found.
  const savedVariants = useSaved()
  const [catalog, setCatalog] = useState<Record<string, Product | null>>({})
  const requested = useRef(new Set<string>())
  // Failed writes in a row (0 = none). A new failure scrolls the alert into view again.
  const [storageFails, setStorageFails] = useState(0)
  const reportWrite = (ok: boolean) => setStorageFails((n) => (ok ? 0 : n + 1))
  // Label of the add-all button for 1.6 s after a click; null = normal label.
  const [addedLabel, setAddedLabel] = useState<string | null>(null)
  // Some saved paintings are no longer sold in the saved version and were skipped. Stays until the next action.
  const [skippedNote, setSkippedNote] = useState(false)
  const addedTimer = useRef<number | undefined>(undefined)
  const [undo, setUndo] = useState<UndoState | null>(null)
  const undoId = useRef(0)
  const closeUndo = useCallback(() => setUndo(null), [])

  useEffect(() => () => window.clearTimeout(addedTimer.current), [])

  useEffect(() => {
    if (!loaded) return
    const missing = savedVariants.map((v) => v.productId).filter((id) => !requested.current.has(id))
    if (missing.length === 0) return
    missing.forEach((id) => requested.current.add(id))
    void Promise.all(missing.map(async (id) => [id, await fetchProduct(id)] as const)).then((found) =>
      setCatalog((prev) => ({ ...prev, ...Object.fromEntries(found) }))
    )
  }, [savedVariants, loaded])

  const entries: SavedEntry[] = savedVariants.flatMap((variant) => {
    const product = catalog[variant.productId]
    return product ? [{ product, variant }] : []
  })
  const productsLoading = savedVariants.some((v) => catalog[v.productId] === undefined)

  // Exact price of the saved variant, or null when that combination is no longer sold.
  function unitPrice({ product, variant }: SavedEntry): number | null {
    const size = product.sizes.find((s) => s.id === variant.sizeId) ?? product.sizes[0]
    const base = variantPrice(product, size?.code, variant.attrs ?? {})
    return base === null ? null : variantSale(base, product, campaigns).price
  }

  function addAllToCart() {
    let written = 0
    let failed = false
    const total = entries.length
    entries.forEach((entry) => {
      const { product, variant } = entry
      const size = product.sizes.find((s) => s.id === variant.sizeId) ?? product.sizes[0]
      const price = unitPrice(entry)
      if (price === null) return
      const ok = upsertCartItem({
        productId: product.id,
        productTitle: product.title,
        sizeId: variant.sizeId,
        sizeLabel: size?.name,
        selectedAttrs: variant.attrs ?? {},
        quantity: 1,
        unitPrice: price,
        variantImageUrl: (pickVariantImage(product.images, variant.attrs ?? {}) ?? product.images[0])?.url,
      })
      if (ok) written += 1
      else failed = true
    })
    reportWrite(!failed)
    setSkippedNote(false)
    if (failed) return
    // Paintings no longer sold in the saved version are skipped: say so, never claim they were added.
    const skipped = written < total
    setSkippedNote(skipped)
    setAddedLabel(skipped ? FEEDBACK_COPY.addedSome(written, total) : FEEDBACK_COPY.added)
    window.clearTimeout(addedTimer.current)
    addedTimer.current = window.setTimeout(() => setAddedLabel(null), 1600)
  }

  function removeSaved(product: Product) {
    setSkippedNote(false)
    const dropCapture = capture()
    const removed = removeSavedProduct(product.id)
    if (!removed) {
      dropCapture()
      // Only a painting that is still saved means the write failed.
      if (getSavedProducts().some((v) => v.productId === product.id)) reportWrite(false)
      return
    }
    reportWrite(true)
    undoId.current += 1
    setUndo({
      id: undoId.current,
      message: FEEDBACK_COPY.unsaved(shortTitle(product.title)),
      onUndo: () => {
        const dropRestore = capture()
        if (!restoreSavedProduct(removed.variant, removed.index)) {
          dropRestore()
          reportWrite(false)
        }
      },
    })
  }

  const count = entries.length
  const showEmpty = loaded && !productsLoading && count === 0 && savedVariants.length === 0
  const { scope, capture } = useListMotion(`${showEmpty ? 'empty:' : ''}${entries.map((e) => e.product.id).join('|')}`)

  return (
    <div className="paper dd-page flex min-h-screen flex-col" style={{ backgroundColor: 'var(--bg-page)' }}>
      <DeskHeader />
      <TopBar title={SAVED_COPY.title} onMenu={() => setIsMenuOpen(true)} />
      <MenuDrawer open={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      {/* Phone: the path would only repeat the title right below it. The JSON-LD stays. */}
      <div className="max-md:h-3 max-md:overflow-hidden max-md:[&_nav]:hidden">
        <Breadcrumbs items={[{ label: 'Trang chủ', href: '/' }, { label: SAVED_COPY.title }]} />
      </div>

      <PageHead
        title={SAVED_COPY.title}
        intro={loaded ? `${savedVariants.length} ${SAVED_COPY.countSuffix} · ${SAVED_COPY.deviceNote}` : '\u00a0'}
      />

      {/* phone: keeps the footer still while the list (or the empty panel) loads */}
      <Container className="flex flex-1 flex-col max-md:min-h-[260px]">
        {SHOW_SAVED_SYNC && (
          <div className="mb-4">
            <SavedSync localVariants={savedVariants} onMerged={(list) => {
              reportWrite(setSavedProducts(list))
            }} />
          </div>
        )}

        <StorageAlert failures={storageFails} className="mb-4" />

        <div ref={scope} className="contents">
          {!loaded || productsLoading ? (
            <>
              <div aria-busy="true" aria-label="Đang tải" className="md:hidden">
                {(savedVariants.length > 0 ? savedVariants : [null]).map((v, i) => (
                  <div key={v?.productId ?? i} className="flex items-center gap-3 py-3">
                    <Skeleton className="aspect-[19/10] w-[42%] shrink-0 rounded-lg" />
                    <div className="flex flex-1 flex-col gap-2">
                      <Skeleton style={{ height: 16, width: '80%' }} />
                      <Skeleton style={{ height: 16, width: '50%' }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="max-md:hidden">
                <CardSkeletonGrid />
              </div>
            </>
          ) : showEmpty ? (
            <div data-flip="empty" data-flip-item="">
              <StatePanel icon={<IconHeart size={22} color="currentColor" />} title="Chưa có sản phẩm đã lưu" text="Bấm hình trái tim để lưu sản phẩm.">
                <div className={PANEL_ACTIONS}>
                  <Link href="/products" className="dd-btn dd-btn-solid">
                    Xem tranh
                  </Link>
                </div>
              </StatePanel>
            </div>
          ) : (
            <div className={`${PRODUCT_GRID} max-md:grid-cols-1 max-md:gap-0 max-md:divide-y max-md:divide-[var(--border)]`}>
              {entries.map(({ product, variant }) => (
                <div key={product.id} data-flip={product.id} data-flip-item="" className="relative max-md:py-3">
                  <ProductCard
                    row
                    product={{ ...product, defaultVariant: { ...product.defaultVariant, ...(variant.attrs ?? {}) } }}
                    onOpen={() => router.push(productPath(product.id, { sizeId: variant.sizeId, attrs: variant.attrs }))}
                  />
                  <button
                    type="button"
                    data-remove=""
                    onClick={() => removeSaved(product)}
                    aria-label={`${SAVED_COPY.remove} ${product.title}`}
                    className="press absolute top-1/2 -right-2 z-10 -mt-[22px] grid h-11 w-11 place-items-center rounded-full text-[var(--accent)] md:top-2 md:right-2 md:[&_svg]:size-4 md:mt-0 md:border md:border-[var(--border-control)] md:bg-[var(--bg-card)]"
                  >
                    <IconHeart size={20} color="currentColor" filled />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {showEmpty && <PaintingSuggestions />}

        {/* Phone: after the list, full width. md and up: above the list. */}
        {count > 0 && (
          <div className="mt-4 flex flex-col gap-2 md:order-first md:mt-0 md:mb-4 md:flex-row md:items-center md:gap-3">
            <button type="button" onClick={addAllToCart} className="dd-btn dd-btn-solid shrink-0 max-md:min-h-12">
              <Roll value={addedLabel ?? (count === 1 ? SAVED_COPY.addOne : SAVED_COPY.addAll)} dir={addedLabel ? 1 : -1} />
            </button>
            <span role="status" className="min-w-0 text-body leading-6 text-[var(--text-secondary)]">
              {skippedNote ? FEEDBACK_COPY.someNotSold : ''}
            </span>
          </div>
        )}
      </Container>

      <Footer />
      <UndoBar undo={undo} onClose={closeUndo} />
    </div>
  )
}
