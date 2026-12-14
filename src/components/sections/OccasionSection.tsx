import Link from 'next/link'
import { Container } from '@/components/layout/Container'
import { HOME_OCCASIONS } from '@/lib/content-data'

export function OccasionSection() {
  return (
    <Container className="mt-3">
      <nav aria-label="Quà tặng theo dịp" className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-4">
        {HOME_OCCASIONS.map((o) => (
          <Link key={o.id} href={o.href} className="dd-card flex min-h-11 min-w-0 flex-col justify-center px-2 py-1 md:min-h-14 md:px-3">
            <span className="block text-[13px] font-semibold leading-[18px] md:text-[14px]">{o.title}</span>
            <span className="block text-[12px] leading-4 text-[var(--text-muted-strong)]">{o.picks}</span>
          </Link>
        ))}
      </nav>
    </Container>
  )
}
