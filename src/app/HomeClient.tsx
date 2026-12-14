'use client'

import { Footer } from '@/components/layout/Footer'
import { DeskHeader } from '@/components/layout/Header'
import { MenuDrawer } from '@/components/layout/MenuDrawer'
import { TopBar } from '@/components/layout/TopBar'
import { ContactBubbles } from '@/components/ui/ContactBubbles'
import { SearchOverlay } from '@/components/ui/SearchOverlay'
import { BannerSection } from '@/components/sections/BannerSection'
import { ThemeHero } from '@/components/theme/ThemeHero'
import { useTheme } from '@/components/theme/ThemeProvider'
import { CampaignsSection } from '@/components/sections/CampaignsSection'
import { CategoryTilesSection } from '@/components/sections/CategoryTilesSection'
import { CraftBandSection } from '@/components/sections/CraftBandSection'
import { CraftDetailSection } from '@/components/sections/CraftDetailSection'
import { CustomerPhotosSection } from '@/components/sections/CustomerPhotosSection'
import { FeaturedProductsSection } from '@/components/sections/FeaturedProductsSection'
import { GiftServiceSection } from '@/components/sections/GiftServiceSection'
import { CamNangSection } from '@/components/sections/CamNangSection'
import { OccasionSection } from '@/components/sections/OccasionSection'
import { VisitBlock } from '@/components/sections/VisitBlock'
import { CATEGORIES } from '@/lib/data'
import {
  fetchBanners,
  fetchCustomerPhotos,
  fetchCategories,
  fetchProducts,
  type Banner,
  type Campaign,
} from '@/lib/storefront-api'
import { useCampaigns } from '@/lib/use-campaigns'
import { SWR_KEYS } from '@/lib/swr-keys'
import type { Category, CustomerPhoto, Product } from '@/lib/types'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import useSWR from 'swr'

interface HomeClientProps {
  initialCategories: Category[]
  initialProducts: Product[]
  initialBanners: Banner[]
  initialCampaigns: Campaign[]
  initialCustomerPhotos: CustomerPhoto[]
}

// Home section order per HANDOFF "Home": Hero → Theo dịp → Danh mục → Chi tiết thủ công →
// Khuyến mãi → Yêu thích → Quà biếu → Làng nghề → Ảnh khách hàng → Cẩm nang → Showroom → Footer.
// Sections without data render nothing (campaigns hidden at 0).
export default function HomeClient({
  initialCategories,
  initialProducts,
  initialBanners,
  initialCampaigns,
  initialCustomerPhotos,
}: HomeClientProps) {
  const router = useRouter()
  const { theme, config } = useTheme()
  const themedHero = config.themes[theme].banner.active
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  const { data: categoriesData = [] } = useSWR(SWR_KEYS.categories, fetchCategories, {
    fallbackData: initialCategories,
  })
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

  const categories = useMemo(() => {
    const catsWithCounts = categoriesData.map((cat) => ({
      ...cat,
      productCount: allProducts.filter((p) => p.categoryId === cat.id).length,
    }))
    return catsWithCounts.length > 0 ? catsWithCounts : CATEGORIES
  }, [categoriesData, allProducts])

  const featuredProducts = useMemo(() => allProducts.slice(0, 4), [allProducts])

  return (
    <div className="paper" style={{ background: 'var(--bg-page)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <DeskHeader />
      <TopBar
        onMenu={() => setIsMenuOpen(true)}
        onOpenSaved={() => router.push('/saved')}
        onSearch={() => setIsSearchOpen(!isSearchOpen)}
      />

      {themedHero ? <ThemeHero /> : <BannerSection banners={banners} />}

      <SearchOverlay
        open={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        categories={categories}
        initialProducts={featuredProducts}
      />

      <OccasionSection />

      <CategoryTilesSection categories={categories} />

      <CraftDetailSection />

      <CampaignsSection campaigns={campaignsData} />

      <FeaturedProductsSection
        products={allProducts}
        loading={isLoading}
        activeCategoryId="all"
        categories={categories}
      />

      <GiftServiceSection />

      <CraftBandSection />

      <CustomerPhotosSection photos={customerPhotos} />

      <CamNangSection />

      <VisitBlock />

      <div style={{ flex: 1 }} />

      <Footer />

      <ContactBubbles />
      <MenuDrawer open={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </div>
  )
}
