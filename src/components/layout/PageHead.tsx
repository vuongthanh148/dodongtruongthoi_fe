import { Container } from '@/components/layout/Container'

// Dense page heading: h1 with an optional one-line factual note beside it.
export function PageHead({ title, intro }: { title: React.ReactNode; intro?: React.ReactNode }) {
  return (
    <Container className="mb-2 flex flex-col md:mb-3 md:flex-row md:flex-wrap md:items-baseline md:gap-x-4">
      <h1 className="m-0 text-[22px] font-semibold leading-[30px] md:text-[28px] md:leading-9">{title}</h1>
      {intro && <p className="m-0 text-[13px] leading-[19px] text-[var(--text-secondary)]">{intro}</p>}
    </Container>
  )
}
