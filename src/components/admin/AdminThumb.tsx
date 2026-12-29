import { imgUrl } from '@/lib/image'
import { cn } from '@/lib/utils'

/** Painting photo in an admin list: 19:10, 84px wide on phones and 96px from md, never cropped. */
export function AdminThumb({ src, alt, dimmed = false }: { src?: string | null; alt: string; dimmed?: boolean }) {
  return (
    <div data-admin-thumb="" className={cn('aspect-[19/10] w-[84px] shrink-0 overflow-hidden rounded-md border border-admin-border bg-admin-border-soft md:w-24', dimmed && 'opacity-55')}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imgUrl(src, { w: 200 })} alt={alt} loading="lazy" decoding="async" className="block h-full w-full object-contain" />
      ) : null}
    </div>
  )
}
