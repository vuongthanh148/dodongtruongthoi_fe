import { SOCIAL_LINKS } from '@/lib/constants'
import { giftOccasions, metaList } from '@/lib/listing-occasions'
import type { Product } from '@/lib/types'

// "Tranh theo dịp" tile for the end of a product grid. Unlike QuickPickTile it shows at every width.
export function OccasionTile({ products, className = '' }: { products: Product[]; className?: string }) {
  return (
    <div className={`flex min-w-0 flex-col justify-between gap-2 rounded-lg border-[1.5px] border-dashed border-[var(--accent)] p-3 md:gap-3 md:p-4 ${className}`}>
      <span className="font-heading text-[16px] md:text-[22px] font-semibold leading-[1.3]">Tranh theo dịp</span>
      <ul className="m-0 list-none p-0">
        {giftOccasions(products).slice(0, 3).map((o) => (
          <li key={o.id} className="border-t border-[var(--border-soft)] py-1.5 text-[14px] leading-[1.4]">
            <b>{o.label}:</b> {metaList(o)}
          </li>
        ))}
      </ul>
      <span className="text-[14px] leading-normal max-md:hidden text-[var(--text-secondary)]">Gửi ảnh tường qua Zalo để được tư vấn.</span>
      <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" className="dd-btn">
        Nhắn Zalo
      </a>
    </div>
  )
}
