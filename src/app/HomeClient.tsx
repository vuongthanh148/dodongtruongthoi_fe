'use client'

import { Footer } from '@/components/layout/Footer'
import { DeskHeader } from '@/components/layout/Header'
import { MenuDrawer } from '@/components/layout/MenuDrawer'
import { TopBar } from '@/components/layout/TopBar'
import { FooterStrip } from '@/components/theme/seasonal/FooterStrip'
import { GutterOrnaments } from '@/components/theme/seasonal/GutterOrnaments'
import { useSeasonal } from '@/components/theme/seasonal/useSeasonal'
import { ThemeHero } from '@/components/theme/ThemeHero'
import { useTheme } from '@/components/theme/ThemeProvider'
import { CampaignsSection } from '@/components/sections/CampaignsSection'
import { CraftDetailSection } from '@/components/sections/CraftDetailSection'
import { CustomerPhotosSection } from '@/components/sections/CustomerPhotosSection'
import { FeaturedProductsSection } from '@/components/sections/FeaturedProductsSection'
import { CamNangSection } from '@/components/sections/CamNangSection'
import { OccasionSection } from '@/components/sections/OccasionSection'
import { HomeHero, HomeSideTiles } from '@/components/sections/HomeHero'
import { TrustStrip } from '@/components/sections/TrustStrip'
import { Container } from '@/components/layout/Container'
import {
  fetchBanners,
  fetchCustomerPhotos,
  fetchProducts,
  type Banner,
  type Campaign,
} from '@/lib/storefront-api'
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
}

// Home order follows the dense design: hero, promises, occasions, campaigns (only when
// live), products, customer photos, craft detail, articles, footer.
export default function HomeClient({
  initialProducts,
  initialBanners,
  initialCampaigns,
  initialCustomerPhotos,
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
    <div className={`paper ${seasonal ? 'dd-season-home relative' : ''}`} style={{ backgroundColor: 'var(--bg-page)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <DeskHeader />
      <TopBar onMenu={() => setIsMenuOpen(true)} />
      {/* Tết / Giáng sinh: lanterns, couplets, hanging baubles in the side gutters (desktop >= 1424px) */}
      <GutterOrnaments />

      {seasonal ? (
        // Seasonal themes keep the CMS banner as the hero; their ornaments sit in its reserved right zone.
        <HomeHero banners={banners} />
      ) : themedHero ? (
        <ThemeHero />
      ) : (
        <HomeHero banners={banners} />
      )}

      <TrustStrip />

      <OccasionSection />

      <CampaignsSection campaigns={campaignsData} />

      <FeaturedProductsSection products={allProducts} loading={isLoading} />

      <Container className="mt-3 md:hidden">
        <HomeSideTiles className="grid grid-cols-2 gap-2" />
      </Container>

      <CustomerPhotosSection photos={customerPhotos} />

      <CraftDetailSection />

      <CamNangSection />

      <div style={{ flex: 1 }} />

      <FooterStrip />

      <Footer />

      <MenuDrawer open={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </div>
  )
}
