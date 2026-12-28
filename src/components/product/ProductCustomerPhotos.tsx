/* eslint-disable @next/next/no-img-element */
import { isShopPhoto } from '@/components/sections/CustomerPhotosSection'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { SOCIAL_LINKS } from '@/lib/constants'
import { imgUrl } from '@/lib/image'
import type { CustomerPhoto } from '@/lib/storefront-api'

const SHOWN = 4

// Customer photos that the shop linked to this painting. No linked photo, no section: under one painting, a photo of
// another one would be taken for it.
export function ProductCustomerPhotos({ photos, productId }: { photos: CustomerPhoto[]; productId: string }) {
  const real = photos.filter((p) => p.isActive && p.productId === productId && isShopPhoto(p.imageUrl)).slice(0, SHOWN)
  if (real.length === 0) return null
  return (
    <section>
      <SectionTitle title="Ảnh khách hàng" action={{ label: 'Gửi ảnh', href: SOCIAL_LINKS.zalo }} />
      {/* Phone, two per row: with an odd number the first photo takes a whole row, so no half row stays empty. */}
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
        {real.map((photo, i) => (
          <img
            key={photo.id}
            src={imgUrl(photo.imageUrl, { w: 640 })}
            alt={photo.caption ? `Tranh đồng, ${photo.caption}` : 'Tranh đồng tại nhà khách hàng'}
            loading="lazy"
            className={`block w-full rounded-[8px] bg-[var(--bg-surface-alt)] object-cover md:h-[190px] ${
              i === 0 && real.length % 2 === 1 ? 'max-md:col-span-2 max-md:aspect-[16/9]' : 'max-md:h-[100px]'
            }`}
          />
        ))}
      </div>
    </section>
  )
}
