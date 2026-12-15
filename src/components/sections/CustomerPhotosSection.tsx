import { Container } from '@/components/layout/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { SOCIAL_LINKS } from '@/lib/constants'
import { imgUrl } from '@/lib/image'
import type { CustomerPhoto } from '@/lib/storefront-api'

// Only photos uploaded to the shop's own library count as customer photos. Stock images (Unsplash) that the CMS
// carries are not customers' homes and show no painting, so they are left out until replaced with real photos.
const isShopPhoto = (url: string) => url.startsWith('https://res.cloudinary.com/')

export function CustomerPhotosSection({ photos: all, limit = 7 }: { photos: CustomerPhoto[]; limit?: number }) {
  const photos = all.filter((p) => isShopPhoto(p.imageUrl))
  if (photos.length === 0) {
    return null
  }

  return (
    <Container>
      <section className="mt-6 md:mt-8">
        <SectionTitle title="Ảnh khách hàng" action={{ label: 'Gửi ảnh nhà bạn', href: SOCIAL_LINKS.zalo }} />
        <div className="grid auto-rows-[114px] grid-cols-2 gap-2 md:auto-rows-[155px] md:grid-cols-3 lg:auto-rows-[180px] lg:grid-cols-[2fr_1fr_1fr_1fr] lg:gap-3">
          {photos.slice(0, limit).map((photo, i) => (
            <figure key={photo.id} className={`relative m-0 overflow-hidden rounded-[var(--r-md)] ${i === 0 ? 'col-span-2 row-span-2 md:col-span-3 lg:col-span-1' : ''}`}>
              {/* The photo shows whole (object-contain, never cropped); a blurred copy fills the spare space. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imgUrl(photo.imageUrl, { w: 200 })} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-70 blur-xl" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imgUrl(photo.imageUrl, { w: i === 0 ? 1200 : 600 })} alt={photo.caption || 'Tranh đồng tại nhà khách hàng'} loading="lazy" className="absolute inset-0 h-full w-full object-contain" />
              {photo.caption && (
                <figcaption className="absolute bottom-1 left-1 rounded-[6px] bg-[rgba(20,14,9,0.7)] px-2 py-0.5 text-[12px] text-white">{photo.caption}</figcaption>
              )}
            </figure>
          ))}
        </div>
      </section>
    </Container>
  )
}
