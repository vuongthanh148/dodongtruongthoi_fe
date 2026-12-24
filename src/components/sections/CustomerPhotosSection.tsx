import Link from 'next/link'
import { GutterOrnaments } from '@/components/theme/seasonal/GutterOrnaments'
import { Container } from '@/components/layout/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { SOCIAL_LINKS } from '@/lib/constants'
import { imgUrl } from '@/lib/image'
import { shortTitle } from '@/lib/short-title'
import type { CustomerPhoto } from '@/lib/storefront-api'
import type { Product } from '@/lib/types'

// Only photos uploaded to the shop's own library count as customer photos. Stock images (Unsplash) that the CMS
// carries are not customers' homes and show no painting, so they are left out until replaced with real photos.
export const isShopPhoto = (url: string) => url.startsWith('https://res.cloudinary.com/')

// Crop position for photos with a printed caption, so the frame shows the painting and not the caption. Others use DEFAULT_POS.
const DEFAULT_POS = '50% 30%'
const POS: Record<string, string> = {
  bfpqn9pzca8q5wszz2wc: '50% 15%',
  jevc8vk274vig6pf1pej: '50% 47%',
}
const posFor = (url: string) => POS[url.split('/').pop()?.split('.')[0] ?? ''] ?? DEFAULT_POS

// The layout holds 7 photos: one large, six small.
const SLOTS = 7

const LIB = 'https://res.cloudinary.com/dodongtruongthoi/image/upload/'
// Real photos of the shop's paintings from its product library. They fill the slots that customer photos do not, and are
// captioned with the painting only: where they were taken is not recorded, so no place is claimed.
const SHOP_PHOTOS: Array<Pick<CustomerPhoto, 'id' | 'imageUrl' | 'caption'> & { pos: string; slug?: string }> = [
  { id: 'shop-thuan-buom', slug: 'thuan-buom-xuoi-gio', imageUrl: `${LIB}v1797128085/library/yzhfdjwcsvyio4orqc5b.jpg`, caption: 'Thuận Buồm Xuôi Gió', pos: '50% 58%' },
  { id: 'shop-ma-dao', slug: 'ma-dao-thanh-cong', imageUrl: `${LIB}v1785686232/library/ghebbfu6xwvsjdt8g6nf.png`, caption: 'Mã Đáo Thành Công', pos: '50% 47%' },
  { id: 'shop-chim-cong', slug: 'chim-cong', imageUrl: `${LIB}v1797128120/library/haszqcujjxouskyxqhwj.jpg`, caption: 'Ngọc Đường Phú Quý', pos: '50% 72%' },
]

export function CustomerPhotosSection({ photos: all, products }: { photos: CustomerPhoto[]; products: Product[] }) {
  // A linked photo opens its painting, and shows the painting's name when no place is written.
  const nameOf = (id: string | null | undefined) => products.find((p) => p.id === id)?.title
  const customer = all.filter((p) => isShopPhoto(p.imageUrl)).slice(0, SLOTS)
  if (customer.length === 0) {
    return null
  }
  const filler = SHOP_PHOTOS.slice(0, SLOTS - customer.length)
  const shown: Array<{ id: string; imageUrl: string; caption?: string | null; pos: string; slug?: string }> = [
    ...customer.map((p) => {
      const name = nameOf(p.productId)
      return { ...p, pos: posFor(p.imageUrl), caption: p.caption || (name ? shortTitle(name) : null), slug: name && p.productId ? p.productId : undefined }
    }),
    ...filler,
  ]

  return (
    <div className="relative">
      {/* Tết firecracker strings hang in the gutters level with this section (desktop >= 1424px only) */}
      <div className="absolute inset-x-0 top-6 bottom-0 md:top-8">
        <GutterOrnaments anchored />
      </div>
      <Container>
      <section className="mt-10 md:mt-12 lg:mt-8">
        {/* "Ảnh khách hàng" only when every photo is a customer's: shop photos must not be passed off as theirs. */}
        <SectionTitle title={filler.length === 0 ? 'Ảnh khách hàng' : 'Ảnh thực tế'} action={{ label: 'Gửi ảnh', href: SOCIAL_LINKS.zalo }} />
        {/* Phone: 2 columns, 5 photos. Tablet: 3 columns, 4 photos. lg: 7 photos, the first one large (2 rows).
            Wide frames crop to the painting on the wall. A photo with a known painting links to it. */}
        <div className="grid auto-rows-[114px] grid-cols-2 gap-2 md:auto-rows-[155px] md:grid-cols-3 md:gap-3 lg:auto-rows-[180px] lg:grid-cols-[2fr_1fr_1fr_1fr]">
          {shown.map((photo, i) => {
            const inner = (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imgUrl(photo.imageUrl, { w: i === 0 ? 1280 : 640 })} alt={photo.caption ? `Tranh đồng, ${photo.caption}` : 'Tranh đồng tại nhà khách hàng'} loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: photo.pos }} />
                {photo.slug && i === 0 && (
                  <span aria-hidden="true" className="absolute right-3 top-3 rounded-[6px] bg-[var(--bg-card)] px-3 py-1.5 text-[14px] font-semibold leading-5 text-[var(--accent)] md:bottom-3 md:top-auto">
                    Xem tranh →
                  </span>
                )}
              </>
            )
            return (
              <figure
                key={photo.id}
                className={`relative m-0 overflow-hidden rounded-lg bg-[var(--bg-surface-alt)] ${i === 0 ? 'col-span-full row-span-2 lg:col-span-1' : ''} ${i === 4 ? 'md:hidden lg:block' : i > 4 ? 'hidden lg:block' : ''}`}
              >
                {photo.slug ? (
                  <Link href={`/products/${photo.slug}`} aria-label={`Xem tranh ${photo.caption ?? ''}`.trim()} className="absolute inset-0 block">
                    {inner}
                  </Link>
                ) : (
                  inner
                )}
                {photo.caption && (
                  <figcaption className="pointer-events-none absolute bottom-2 left-2 rounded-[8px] bg-[rgba(20,14,9,0.7)] px-2 py-0.5 text-[12px] text-white">{photo.caption}</figcaption>
                )}
              </figure>
            )
          })}
        </div>
      </section>
      </Container>
    </div>
  )
}
