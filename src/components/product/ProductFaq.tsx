import { SectionTitle } from '@/components/ui/SectionTitle'
import type { FaqItem } from '@/lib/pdp-faq'

// "Hỏi đáp": native details, the first one open. The same questions go into the page's FAQPage data (app/products/[id]/page.tsx).
export function ProductFaq({ items }: { items: FaqItem[] }) {
  return (
    <section>
      <SectionTitle title="Hỏi đáp" action={{ label: 'Xem thêm', href: '/faq' }} />
      <div className="dd-card overflow-hidden">
        {items.map((item, i) => (
          <details key={item.q} open={i === 0} className={i ? 'border-t border-[var(--border-soft)]' : ''}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-3 py-2 text-[16px] font-semibold [&::-webkit-details-marker]:hidden">
              {item.q}
              <span aria-hidden="true" className="text-[var(--accent)]">
                +
              </span>
            </summary>
            <p className="m-0 px-3 pb-3 text-[16px] leading-[1.55] text-[var(--text-secondary)]">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
