import { ArtPiece } from '@/components/ui/ArtPiece'
import type { CartItem } from '@/lib/types'

type Tone = 'gold' | 'red' | 'bronze' | 'dark'
type Frame = 'bronze' | 'gold' | 'dark' | 'carved'

/** Picture of a cart line: the real variant image, or the placeholder tint when it has none. Fills its parent's box. */
export function LineThumb({ item, src, alt }: { item: CartItem; src: string | null | undefined; alt: string }) {
  return (
    <ArtPiece
      bg={(item.selectedAttrs?.['bg_tone'] as Tone | undefined) ?? 'gold'}
      frame={(item.selectedAttrs?.['frame'] as Frame | undefined) ?? 'bronze'}
      label={src ? alt : ''}
      pad={0}
      imgSrc={src ?? null}
      className="overflow-hidden rounded-[8px]"
      style={{ aspectRatio: 'auto', height: '100%', width: '100%', boxShadow: 'none' }}
    />
  )
}
