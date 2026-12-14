import {
  fetchBanners,
  fetchCampaigns,
  fetchCustomerPhotos,
  fetchProducts,
} from '@/lib/storefront-api'
import HomeClient from './HomeClient'

export default async function Home() {
  const [products, banners, campaigns, customerPhotos] = await Promise.all([
    fetchProducts(),
    fetchBanners(),
    fetchCampaigns(),
    fetchCustomerPhotos(),
  ])

  return (
    <HomeClient
      initialProducts={products}
      initialBanners={banners}
      initialCampaigns={campaigns}
      initialCustomerPhotos={customerPhotos}
    />
  )
}
