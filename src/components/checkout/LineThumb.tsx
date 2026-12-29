import { ArtPiece } from '@/components/ui/ArtPiece'
import { imgUrl } from '@/lib/image'
import type { CartItem } from '@/lib/types'

type Tone = 'gold' | 'red' | 'bronze' | 'dark'
type Frame = 'bronze' | 'gold' | 'dark' | 'carved'

/** Picture of a cart line: the real variant image, or the placeholder tint when it has none. Fills its parent's box; the whole painting shows, never cropped. */
export function LineThumb({ item, src, alt }: { item: CartItem; src: string | null | undefined; alt: string }) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={imgUrl(src, { w: 800 })} alt={alt} loading="lazy" decoding="async" className="block h-full w-full rounded-[8px] bg-[var(--bg-surface-alt)] object-contain" />
    )
  }
  return (
    <ArtPiece
      bg={(item.selectedAttrs?.['bg_tone'] as Tone | undefined) ?? 'gold'}
      frame={(item.selectedAttrs?.['frame'] as Frame | undefined) ?? 'bronze'}
      label=""
      pad={0}
      className="overflow-hidden rounded-[8px]"
      style={{ aspectRatio: 'auto', height: '100%', width: '100%', boxShadow: 'none' }}
    />
  )
}
