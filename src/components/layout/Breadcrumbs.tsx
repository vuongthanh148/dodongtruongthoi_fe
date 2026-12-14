import Link from 'next/link'
import { Container } from '@/components/layout/Container'

export interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[]
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dodongtruongthoi.com'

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
      <Container>
        <nav aria-label="Đường dẫn">
          <ol className="flex min-h-11 flex-wrap items-center gap-x-2 text-[13px] text-[var(--text-muted-strong)]">
            {items.map((item, i) => {
              const isLast = i === items.length - 1
              return (
                <li key={i} className="flex min-w-0 items-center gap-2">
                  {i > 0 && <span aria-hidden="true">›</span>}
                  {isLast || !item.href ? (
                    <span aria-current={isLast ? 'page' : undefined} className={isLast ? 'text-[var(--text-primary)]' : undefined}>
                      {item.label}
                    </span>
                  ) : (
                    <Link href={item.href} className="dd-link min-w-6 hover:text-[var(--accent)]">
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
