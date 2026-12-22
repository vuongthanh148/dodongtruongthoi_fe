/* eslint-disable @next/next/no-img-element */
import { isShopPhoto } from '@/components/sections/CustomerPhotosSection'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { SOCIAL_LINKS } from '@/lib/constants'
import { imgUrl } from '@/lib/image'
import type { CustomerPhoto } from '@/lib/storefront-api'

const SHOWN = 4

// Real customer photos from the CMS only (uploaded to the shop's own library). Nothing at all when there are none.
export function ProductCustomerPhotos({ photos }: { photos: CustomerPhoto[] }) {
  const real = photos.filter((p) => p.isActive && isShopPhoto(p.imageUrl)).slice(0, SHOWN)
  if (real.length === 0) return null
  return (
    <section>
      <SectionTitle title="Ảnh khách hàng" action={{ label: 'Gửi ảnh', href: SOCIAL_LINKS.zalo }} />
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
        {real.map((photo) => (
          <img
            key={photo.id}
            src={imgUrl(photo.imageUrl, { w: 640 })}
            alt={photo.caption ? `Tranh đồng, ${photo.caption}` : 'Tranh đồng tại nhà khách hàng'}
            loading="lazy"
            className="block h-[100px] w-full rounded-[8px] bg-[var(--bg-surface-alt)] object-cover md:h-[190px]"
          />
        ))}
      </div>
    </section>
  )
}
