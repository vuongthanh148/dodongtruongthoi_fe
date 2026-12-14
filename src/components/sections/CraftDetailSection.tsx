import { Container } from '@/components/layout/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { CRAFT_DETAIL_COPY, CRAFT_STEPS } from '@/lib/content-data'

// "Quy trình thủ công": the six steps of making a bronze painting in Đại Bái.
export function CraftDetailSection() {
  if (CRAFT_STEPS.length === 0) return null

  return (
    <Container>
      <section className="mt-10 md:mt-14 lg:mt-16 xl:mt-[72px]">
        <SectionTitle eyebrow={CRAFT_DETAIL_COPY.eyebrow} title={CRAFT_DETAIL_COPY.title} />

        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-4 md:mb-6">
          <div className="text-[16px] font-semibold md:text-[17px]" style={{ color: 'var(--text-primary)' }}>
            {CRAFT_DETAIL_COPY.stepsTitle}
          </div>
          <div className="max-w-[560px] text-[14px] leading-[1.5]" style={{ color: 'var(--text-muted-strong)' }}>
            {CRAFT_DETAIL_COPY.note}
          </div>
        </div>
        <ol className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-6 border-t p-0 pt-6 sm:grid-cols-2 lg:grid-cols-3" style={{ borderColor: 'var(--border)' }}>
          {CRAFT_STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-3.5">
              <span
                className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full border text-[16px]"
                style={{ borderColor: 'var(--accent)', color: 'var(--accent)', fontFamily: 'var(--font-body)' }}
              >
                {i + 1}
              </span>
              <div>
                <div className="text-[17px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {step.title}
                </div>
                <div className="mt-1 text-[15.5px] leading-[1.55] text-pretty" style={{ color: 'var(--text-secondary)' }}>
                  {step.body}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </Container>
  )
}
