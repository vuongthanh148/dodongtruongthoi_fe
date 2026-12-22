import {
  fetchBanners,
  fetchCampaigns,
  fetchCustomerPhotos,
  fetchProducts,
  fetchSettings,
} from '@/lib/storefront-api'
import { HOME_CONFIG_KEY, parseHomeConfig } from '@/lib/home-config'
import HomeClient from './HomeClient'

export default async function Home() {
  const [products, banners, campaigns, customerPhotos, settings] = await Promise.all([
    fetchProducts(),
    fetchBanners(),
    fetchCampaigns(),
    fetchCustomerPhotos(),
    fetchSettings(),
  ])

  return (
    <HomeClient
      initialProducts={products}
      initialBanners={banners}
      initialCampaigns={campaigns}
      initialCustomerPhotos={customerPhotos}
      homeConfig={parseHomeConfig(settings[HOME_CONFIG_KEY])}
    />
  )
}
