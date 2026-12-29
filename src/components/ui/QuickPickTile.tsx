import { SOCIAL_LINKS } from '@/lib/constants'
import { giftOccasions, metaList } from '@/lib/listing-occasions'
import type { Product } from '@/lib/types'

// Quick-pick tile for the empty cells at the end of the product grid. lg and up only; `span` is the number of
// empty cells it takes (1-3).
const SPAN: Record<number, string> = { 1: 'lg:col-span-1', 2: 'lg:col-span-2', 3: 'lg:col-span-3' }

export function QuickPickTile({ products, span = 1, className = '' }: { products: Product[]; span?: number; className?: string }) {
  return (
    <div data-filler="" className={`hidden min-w-0 flex-col justify-between gap-3 rounded-lg border-[1.5px] border-dashed border-[var(--accent)] p-4 lg:flex ${SPAN[span] ?? SPAN[1]} ${className}`}>
      <span className="font-heading text-[20px] md:text-[22px] font-semibold leading-[1.3]">Tranh theo dịp</span>
      <ul className="m-0 list-none p-0">
        {giftOccasions(products).slice(0, 3).map((o) => (
          <li key={o.id} className="border-t border-[var(--border-soft)] py-1.5 text-[14px] leading-[1.4]">
            <b>{o.label}:</b> {metaList(o)}
          </li>
        ))}
      </ul>
      <span className="text-[14px] leading-normal text-[var(--text-secondary)]">Gửi ảnh tường qua Zalo để được tư vấn.</span>
      <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" className="dd-btn">
        Nhắn Zalo
      </a>
    </div>
  )
}
