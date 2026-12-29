'use client'

import { Footer } from '@/components/layout/Footer'
import { DeskHeader } from '@/components/layout/Header'
import { MenuDrawer } from '@/components/layout/MenuDrawer'
import { TopBar } from '@/components/layout/TopBar'
import { useSeasonal } from '@/components/theme/seasonal/useSeasonal'
import { ThemeHero } from '@/components/theme/ThemeHero'
import { useTheme } from '@/components/theme/ThemeProvider'
import { CraftDetailSection } from '@/components/sections/CraftDetailSection'
import { CustomerPhotosSection } from '@/components/sections/CustomerPhotosSection'
import { FeaturedProductsSection } from '@/components/sections/FeaturedProductsSection'
import { CamNangSection } from '@/components/sections/CamNangSection'
import { OccasionSection } from '@/components/sections/OccasionSection'
import { HomeHero } from '@/components/sections/HomeHero'
import { SizePicker } from '@/components/sections/SizePicker'
import { TrustStrip } from '@/components/sections/TrustStrip'
import {
  fetchBanners,
  fetchCustomerPhotos,
  fetchProducts,
  type Banner,
} from '@/lib/storefront-api'
import type { HomeConfig } from '@/lib/home-config'
import { SWR_KEYS } from '@/lib/swr-keys'
import type { CustomerPhoto, Product } from '@/lib/types'
import { useState, type ReactNode } from 'react'
import useSWR from 'swr'

interface HomeClientProps {
  initialProducts: Product[]
  initialBanners: Banner[]
  initialCustomerPhotos: CustomerPhoto[]
  /** Blocks switched on or off in the CMS (/admin/home). */
  homeConfig: HomeConfig
}

// One gap between any two sections: 32px on phones, 40px from 768px.
const GAP = 'mt-8 md:mt-10'

// A block of the home page. `name` is what tests/homepage-flow.spec.ts checks the order by. A block whose content is
// switched off or empty takes no room.
function Block({ name, gap = GAP, children }: { name: string; gap?: string; children: ReactNode }) {
  return (
    <div data-home={name} className={`${gap} empty:hidden`}>
      {children}
    </div>
  )
}

// Home order, the same on phone, tablet and desktop (decided 29/12/2026): banner, paintings, trust, occasions, size picker,
// craft, photos, articles, footer. Nothing may sit between the banner and the last painting, a campaign included: a live
// campaign shows as the badge, price and end date on the painting cards. tests/homepage-flow.spec.ts fails otherwise.
export default function HomeClient({
  initialProducts,
  initialBanners,
  initialCustomerPhotos,
  homeConfig,
}: HomeClientProps) {
  const { theme, config } = useTheme()
  const seasonal = useSeasonal()
  // A themed hero needs its own heading. The CMS can leave it empty (an empty H1); then the normal hero shows.
  const themeBanner = config.themes[theme].banner
  const themedHero = themeBanner.active && themeBanner.title.trim() !== ''
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const { data: productsData } = useSWR(SWR_KEYS.products, fetchProducts, {
    fallbackData: initialProducts,
  })
  const allProducts = productsData ?? []
  const isLoading = productsData === undefined
  const { data: banners = [] } = useSWR(SWR_KEYS.banners, fetchBanners, {
    fallbackData: initialBanners,
  })
  const { data: customerPhotos = [] } = useSWR(SWR_KEYS.customerPhotos, fetchCustomerPhotos, {
    fallbackData: initialCustomerPhotos,
  })

  return (
    <div className="paper dd-page dd-home home-rise" style={{ backgroundColor: 'var(--bg-page)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <DeskHeader />
      <TopBar onMenu={() => setIsMenuOpen(true)} />

      <Block name="banner" gap="">
        {/* Seasonal themes keep the CMS banner as the hero. */}
        {themedHero && !seasonal ? <ThemeHero /> : <HomeHero banners={banners} />}
      </Block>
      <Block name="paintings" gap="mt-3 md:mt-5">
        <FeaturedProductsSection products={allProducts} loading={isLoading} />
      </Block>
      <Block name="trust" gap="mt-5 md:mt-6">
        <TrustStrip />
      </Block>
      <Block name="occasions">
        <OccasionSection products={allProducts} />
      </Block>
      <Block name="size">{homeConfig.sizePicker ? <SizePicker products={allProducts} /> : null}</Block>
      <Block name="craft">{homeConfig.craftSteps ? <CraftDetailSection /> : null}</Block>
      <Block name="photos">
        {homeConfig.customerPhotos ? <CustomerPhotosSection photos={customerPhotos} products={allProducts} /> : null}
      </Block>
      <Block name="articles">
        <CamNangSection />
      </Block>

      <div style={{ flex: 1 }} />

      <Block name="footer" gap="">
        <Footer />
      </Block>

      <MenuDrawer open={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </div>
  )
}
