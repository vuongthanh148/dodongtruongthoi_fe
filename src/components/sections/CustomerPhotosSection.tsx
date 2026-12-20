import { GutterOrnaments } from '@/components/theme/seasonal/GutterOrnaments'
import { Container } from '@/components/layout/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { SOCIAL_LINKS } from '@/lib/constants'
import { imgUrl } from '@/lib/image'
import type { CustomerPhoto } from '@/lib/storefront-api'

// Only photos uploaded to the shop's own library count as customer photos. Stock images (Unsplash) that the CMS
// carries are not customers' homes and show no painting, so they are left out until replaced with real photos.
const isShopPhoto = (url: string) => url.startsWith('https://res.cloudinary.com/')

export function CustomerPhotosSection({ photos: all, limit = 8 }: { photos: CustomerPhoto[]; limit?: number }) {
  const photos = all.filter((p) => isShopPhoto(p.imageUrl))
  const cut = photos.slice(0, limit)
  const shown = cut.length > 2 && cut.length % 2 ? cut.slice(0, -1) : cut
  if (photos.length === 0) {
    return null
  }

  return (
    <div className="relative">
      {/* Tết firecracker strings hang in the gutters level with this section (desktop >= 1424px only) */}
      <div className="absolute inset-x-0 top-6 bottom-0 md:top-8">
        <GutterOrnaments anchored />
      </div>
      <Container>
      <section className="mt-6 md:mt-8">
        <SectionTitle title="Ảnh khách hàng" action={{ label: 'Gửi ảnh nhà bạn', href: SOCIAL_LINKS.zalo }} />
        {/* Uniform grid: every card is the same 4:5 frame; photos are cropped to it, centred slightly above the middle
            so the painting on the wall stays in view. Whole rows only (even count) so no card is left alone. */}
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-3">
          {shown.map((photo) => (
            <figure key={photo.id} className="relative m-0 aspect-[4/5] overflow-hidden rounded-[var(--r-md)] bg-[var(--bg-surface-alt)] shadow-[var(--shadow-soft)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imgUrl(photo.imageUrl, { w: 640 })} alt={photo.caption || 'Tranh đồng tại nhà khách hàng'} loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: '50% 42%' }} />
              {photo.caption && (
                <figcaption className="absolute bottom-2 left-2 rounded-[8px] bg-[rgba(20,14,9,0.7)] px-2 py-0.5 text-[12px] text-white">{photo.caption}</figcaption>
              )}
            </figure>
          ))}
        </div>
      </section>
      </Container>
    </div>
  )
}
