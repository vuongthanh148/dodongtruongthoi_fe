import {
  fetchBanners,
  fetchCampaigns,
  fetchCustomerPhotos,
  fetchSettings,
} from '@/lib/storefront-api'
import { HOME_CONFIG_KEY, parseHomeConfig } from '@/lib/home-config'
import { fetchProductList } from '@/lib/product-list'
import { keepLastPage } from '@/lib/keep-last-page'
import HomeClient from './HomeClient'

export default async function Home() {
  const [products, banners, campaigns, customerPhotos, settings] = await Promise.all([
    fetchProductList(),
    fetchBanners(),
    fetchCampaigns(),
    fetchCustomerPhotos(),
    fetchSettings(),
  ])
  keepLastPage(products.length === 0, 'Product list')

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
