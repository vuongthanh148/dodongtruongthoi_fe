import { Container } from '@/components/layout/Container'
import { CraftSteps } from '@/components/sections/CraftSteps'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { CRAFT_DETAIL_HOTSPOTS } from '@/lib/content-data'

// "Quy trình chế tác": four close-ups of the Cội Nguồn painting (4 in a row on lg, 2 x 2 below), then the 8 steps.
// There is no workshop video yet, so no video block.
export function CraftDetailSection() {
  return (
    <Container>
      <section className="mt-10 md:mt-12 lg:mt-8">
        <SectionTitle title="Quy trình chế tác" action={{ label: 'Xem thêm', href: '/craft-village' }} />
        <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:gap-x-4 md:gap-y-5 lg:grid-cols-4 lg:gap-3">
          {CRAFT_DETAIL_HOTSPOTS.map((h) => (
            <figure key={h.n} className="m-0 min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={h.image} alt={h.imageAlt} loading="lazy" decoding="async" className="block h-[110px] w-full rounded-lg bg-[var(--bg-surface-alt)] object-cover md:h-[150px]" />
              <figcaption className="mt-1 text-[14px]">{h.title}</figcaption>
            </figure>
          ))}
        </div>
        <CraftSteps />
      </section>
    </Container>
  )
}
