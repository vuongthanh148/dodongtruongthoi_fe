'use client'

import Link from 'next/link'
import { Container } from '@/components/layout/Container'
import { MEGA_MENU_GROUPS } from '@/lib/desktop-nav'
import { cn } from '@/lib/utils'

interface MegaMenuProps {
  id: string
  open: boolean
  onMouseEnter: () => void
  onMouseLeave: () => void
}

export function MegaMenu({ id, open, onMouseEnter, onMouseLeave }: MegaMenuProps) {
  const single = MEGA_MENU_GROUPS.length === 1

  return (
    <div
      id={id}
      role="region"
      aria-label="Danh mục sản phẩm"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      data-open={open}
      className="mm-panel absolute inset-x-0 top-full z-50 border-t border-b border-t-[var(--border-soft)] border-b-[var(--border)] bg-[var(--bg-page)]"
      style={{
        boxShadow: '0 28px 40px -28px rgba(42,31,26,0.45)',
        clipPath: open ? 'inset(0 0 -60px 0)' : 'inset(0 0 100% 0)',
        visibility: open ? 'visible' : 'hidden',
        pointerEvents: open ? 'auto' : 'none',
      }}
    >
      {/* One group (today): its links run across 4 columns, so the panel stays short. More groups: one column each. */}
      <Container className={cn('grid gap-x-8 gap-y-4 py-4', single ? 'grid-cols-1' : 'lg:grid-cols-4')}>
        {MEGA_MENU_GROUPS.map((group) => (
          <div key={group.title} className="min-w-0">
            {!single && (
              <div className="label-mono border-b border-[var(--border)] pb-2 text-[var(--bronze)]">{group.title}</div>
            )}
            <div className={cn('grid gap-x-8', single && 'grid-cols-3 xl:grid-cols-4')}>
              {group.items.map((item) => (
                <Link key={item.label} href={item.href} className="mm-link flex min-h-11 items-center text-[16px] font-medium text-[var(--text-primary)]">
                  {item.label}
                </Link>
              ))}
              <Link href={group.allHref} className="mm-link flex min-h-11 items-center text-[16px] font-semibold text-[var(--accent)]">
                {group.allLabel} →
              </Link>
            </div>
            {group.note && <div className="mt-1 text-[14px] text-[var(--text-muted-strong)]">{group.note}</div>}
          </div>
        ))}
      </Container>
    </div>
  )
}
