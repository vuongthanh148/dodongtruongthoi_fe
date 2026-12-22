import Link from 'next/link'
import { Container } from '@/components/layout/Container'
import { GIFT_SERVICE_COPY } from '@/lib/content-data'
import { HOTLINE, HOTLINE_TEL } from '@/lib/constants'
import { formatPhone } from '@/lib/format'
import { SHOW_ENGRAVE } from '@/lib/features'

// "Quà biếu": name and logo engraving on request. Copy from content-data.ts.
export function GiftServiceSection() {
  if (!SHOW_ENGRAVE) return null
  return (
    <section
      className="mt-8 md:mt-10 lg:mt-12 xl:mt-14"
      style={{ background: 'var(--bg-surface-alt)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-7 py-10 md:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16 xl:py-16">
          <div
            className="relative aspect-[16/10] overflow-hidden rounded-[10px] bg-[var(--bg-card)] lg:aspect-[5/6]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={GIFT_SERVICE_COPY.imageUrl} alt={GIFT_SERVICE_COPY.photoAlt} className="absolute inset-0 h-full w-full object-contain" />
          </div>
          <div className="flex flex-col gap-5 md:gap-6">
            <span className="eyebrow">{GIFT_SERVICE_COPY.eyebrow}</span>
            <h2 className="font-heading text-[30px] font-medium leading-[1.08] md:text-[36px] lg:text-[40px] xl:text-[46px]" style={{ textWrap: 'balance', color: 'var(--text-primary)' }}>
              {GIFT_SERVICE_COPY.title}
            </h2>
            <p className="m-0 text-[17px] leading-[1.6] md:text-[18px]" style={{ color: 'var(--text-secondary)' }}>
              {GIFT_SERVICE_COPY.body}
            </p>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/contact"
                className="inline-flex h-[50px] items-center justify-center rounded-[6px] px-[22px] text-[15px] font-semibold text-white"
                style={{ background: 'var(--accent)', textDecoration: 'none' }}
              >
                {GIFT_SERVICE_COPY.primaryCta}
              </Link>
              <a
                href={HOTLINE_TEL}
                className="inline-flex h-[50px] items-center justify-center rounded-[6px] border px-[22px] text-[15px] font-semibold"
                style={{ borderColor: 'var(--accent)', color: 'var(--accent)', textDecoration: 'none' }}
              >
                Hotline {formatPhone(HOTLINE)}
              </a>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
