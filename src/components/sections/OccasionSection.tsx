'use client'

import Link from 'next/link'
import { Container } from '@/components/layout/Container'
import { useSeasonal } from '@/components/theme/seasonal/useSeasonal'
import { HOME_OCCASIONS } from '@/lib/content-data'

export function OccasionSection() {
  const art = useSeasonal()
  return (
    <Container className="mt-3">
      <nav aria-label="Quà tặng theo dịp" className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
        {HOME_OCCASIONS.map((o) => {
          const thumb = art ? o.thumbUrl : undefined
          return (
            <Link
              key={o.id}
              href={o.href}
              className={`dd-card flex min-h-11 min-w-0 flex-col justify-center px-3.5 py-2.5 md:min-h-14 ${thumb ? 'md:flex-row md:items-center md:justify-start md:gap-3 md:py-2 md:pl-1.5 md:pr-2.5' : ''}`}
            >
              {thumb && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumb} alt="" aria-hidden="true" width={56} height={42} loading="lazy" decoding="async" className="hidden h-[42px] w-14 shrink-0 rounded-[6px] object-cover md:block" />
              )}
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold leading-[18px] md:text-[14px]">{o.title}</span>
                <span className="block text-[12px] leading-4 text-[var(--text-muted-strong)]">{o.picks}</span>
              </span>
            </Link>
          )
        })}
      </nav>
    </Container>
  )
}
