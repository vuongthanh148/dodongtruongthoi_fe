import Image from 'next/image'
import { Container } from '@/components/layout/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { CRAFT_DETAIL_HOTSPOTS, CRAFT_STEPS } from '@/lib/content-data'

export function CraftDetailSection() {
  return (
    <Container>
      <section className="mt-6 md:mt-8">
        <SectionTitle title="Chi tiết chế tác" action={{ label: 'Xem làng nghề', href: '/lang-nghe' }} />
        <p className="m-0 mb-2 text-[13px] text-[var(--text-muted-strong)]">Chụp gần tranh Cội Nguồn Quê Hương.</p>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
          {CRAFT_DETAIL_HOTSPOTS.map((h) => (
            <figure key={h.n} className="m-0">
              <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-[var(--bg-surface-alt)]">
                <Image src={h.image} alt={h.imageAlt} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-contain" />
              </div>
              <figcaption className="mt-1 text-[13px]">{h.title}</figcaption>
            </figure>
          ))}
        </div>
        <ol className="m-0 mt-3 grid list-none grid-cols-2 gap-2 p-0 md:grid-cols-3 lg:grid-cols-6">
          {CRAFT_STEPS.map((s, i) => (
            <li key={s.title} className="flex min-h-10 items-center gap-2 border-t-2 border-[var(--accent)] bg-[var(--bg-card)] px-3 text-[13px]">
              <b className="text-[var(--accent)]">{i + 1}</b>
              {s.title}
            </li>
          ))}
        </ol>
      </section>
    </Container>
  )
}
