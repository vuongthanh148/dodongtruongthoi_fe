import { Container } from '@/components/layout/Container'
import { CraftSteps } from '@/components/sections/CraftSteps'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { CRAFT_DETAIL_HOTSPOTS } from '@/lib/content-data'

// "Quy trình chế tác": four close-ups of the Cội Nguồn painting (2 x 2 on phones, 4 in a row from 768px), then the steps.
// Phones show icon and name only; the descriptions are on /craft-village ("Xem thêm").
// There is no workshop video yet, so no video block.
export function CraftDetailSection() {
  return (
    <Container>
      <section>
        <SectionTitle title="Quy trình chế tác" action={{ label: 'Xem thêm', href: '/craft-village' }} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-4">
          {CRAFT_DETAIL_HOTSPOTS.map((h) => (
            <figure key={h.n} className="m-0 min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={h.image} alt={h.imageAlt} loading="lazy" decoding="async" className="block h-[96px] w-full rounded-lg bg-[var(--bg-surface-alt)] object-cover md:h-[110px] lg:h-[150px]" />
              <figcaption className="mt-1 text-[14px] leading-5">{h.title}</figcaption>
            </figure>
          ))}
        </div>
        <CraftSteps short />
      </section>
    </Container>
  )
}
