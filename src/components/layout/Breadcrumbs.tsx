import Link from 'next/link'
import { Container } from '@/components/layout/Container'
import { SITE_URL } from '@/lib/constants'

export interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[]
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      ...(item.href ? { item: `${SITE_URL}${item.href}` } : {}),
    })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* phones: a 2-level path only repeats the logo link and the page title, so it is dropped (JSON-LD stays) */}
      {items.length <= 2 ? <div aria-hidden="true" className="h-3 md:hidden" /> : null}
      <Container className={items.length <= 2 ? 'max-md:hidden' : undefined}>
        <nav aria-label="Đường dẫn">
          <ol className="flex min-h-11 flex-wrap items-center gap-x-2 text-[14px] md:text-[16px] text-[var(--text-muted-strong)]">
            {items.map((item, i) => {
              const isLast = i === items.length - 1
              return (
                // phones: a 3-level path drops the last crumb (it repeats the page title)
                <li key={i} className={`min-w-0 items-center gap-2 ${isLast && items.length > 2 ? 'hidden md:flex' : 'flex'}`}>
                  {i > 0 && <span aria-hidden="true">›</span>}
                  {isLast || !item.href ? (
                    <span aria-current={isLast ? 'page' : undefined} className={isLast ? 'text-[var(--text-primary)]' : undefined}>
                      {item.label}
                    </span>
                  ) : (
                    <Link href={item.href} className="dd-link min-w-6 underline hover:text-[var(--accent)]">
                      {item.label}
                    </Link>
                  )}
                </li>
              )
            })}
          </ol>
        </nav>
      </Container>
    </>
  )
}
