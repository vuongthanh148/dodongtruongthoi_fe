import type { ReactNode } from 'react'

// Bordered box for the side column of a content page: a 16/600 title, then its children 16px apart.
export function SidePanel({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`dd-card flex min-w-0 flex-col gap-2 p-3 md:gap-4 md:p-5 ${className}`}>
      {title ? <h2 className="m-0 font-body text-[16px] md:text-[18px] font-semibold leading-[1.4]">{title}</h2> : null}
      {children}
    </section>
  )
}

/** Page body split in the article/main column and a 400px side column from lg (below lg the side column follows). */
export const TWO_COLUMNS = 'grid min-w-0 grid-cols-1 items-start gap-3 md:gap-6 lg:grid-cols-[minmax(0,1fr)_400px]'

/** Row of text links in a side panel: side by side, wrapping. */
export const LINK_ROW = 'flex flex-wrap gap-x-3'

export const TEXT_LINK = 'dd-link text-body font-semibold text-[var(--accent)] underline'
