interface FaqAccordionProps {
  items: { q: string; a: string }[]
}

// Questions as native <details> (first one open), the look of ProductFaq. Every answer is in the server HTML.
export function FaqAccordion({ items }: FaqAccordionProps) {
  return (
    <div className="dd-card min-w-0 overflow-hidden">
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
  )
}
