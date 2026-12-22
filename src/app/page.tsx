import {
  fetchBanners,
  fetchCampaigns,
  fetchCustomerPhotos,
  fetchSettings,
} from '@/lib/storefront-api'
import { HOME_CONFIG_KEY, parseHomeConfig } from '@/lib/home-config'
import { fetchProductList } from '@/lib/product-list'
import HomeClient from './HomeClient'

export default async function Home() {
  const [products, banners, campaigns, customerPhotos, settings] = await Promise.all([
    fetchProductList(),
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
