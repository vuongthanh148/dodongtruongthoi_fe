'use client'

import { Footer } from '@/components/layout/Footer'
import { DeskHeader } from '@/components/layout/Header'
import { MenuDrawer } from '@/components/layout/MenuDrawer'
import { TopBar } from '@/components/layout/TopBar'
import { useSeasonal } from '@/components/theme/seasonal/useSeasonal'
import { ThemeHero } from '@/components/theme/ThemeHero'
import { useTheme } from '@/components/theme/ThemeProvider'
import { CampaignsSection } from '@/components/sections/CampaignsSection'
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
  type Campaign,
} from '@/lib/storefront-api'
import type { HomeConfig } from '@/lib/home-config'
import { useCampaigns } from '@/lib/use-campaigns'
import { SWR_KEYS } from '@/lib/swr-keys'
import type { CustomerPhoto, Product } from '@/lib/types'
import { useState } from 'react'
import useSWR from 'swr'

interface HomeClientProps {
  initialProducts: Product[]
  initialBanners: Banner[]
  initialCampaigns: Campaign[]
  initialCustomerPhotos: CustomerPhoto[]
  /** Blocks switched on or off in the CMS (/admin/home). */
  homeConfig: HomeConfig
}

// Home order. lg and up: hero + side tiles, trust box, occasion tiles, campaigns (only when live), paintings, size
// picker (phase 3), customer photos, craft process, guides. Tablet: hero, trust line, campaigns, paintings, occasion
// list, size picker, customer photos, craft, guides. Phone: the same, with the trust points
// under the first two paintings (inside FeaturedProductsSection). The occasions render in both spots and CSS shows one.
export default function HomeClient({
  initialProducts,
  initialBanners,
  initialCampaigns,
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
  const { data: campaignsData = [] } = useCampaigns({ fallbackData: initialCampaigns })
  const { data: customerPhotos = [] } = useSWR(SWR_KEYS.customerPhotos, fetchCustomerPhotos, {
    fallbackData: initialCustomerPhotos,
  })

  return (
    <div className="paper dd-page home-rise" style={{ backgroundColor: 'var(--bg-page)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <DeskHeader />
      <TopBar onMenu={() => setIsMenuOpen(true)} />

      {seasonal ? (
        // Seasonal themes keep the CMS banner as the hero; their ornaments sit in its reserved right zone.
        <HomeHero banners={banners} />
      ) : themedHero ? (
        <ThemeHero />
      ) : (
        <HomeHero banners={banners} />
      )}

      <TrustStrip />

      <OccasionSection variant="tiles" products={allProducts} />

      <CampaignsSection campaigns={campaignsData} />

      <FeaturedProductsSection products={allProducts} loading={isLoading} />

      <OccasionSection variant="list" products={allProducts} />

      {homeConfig.sizePicker ? <SizePicker products={allProducts} /> : null}

      {homeConfig.customerPhotos ? <CustomerPhotosSection photos={customerPhotos} products={allProducts} /> : null}

      {homeConfig.craftSteps ? <CraftDetailSection /> : null}

      <CamNangSection />

      <div style={{ flex: 1 }} />

      <Footer />

      <MenuDrawer open={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </div>
  )
}
