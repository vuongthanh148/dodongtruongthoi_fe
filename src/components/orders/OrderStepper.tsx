import { ORDER_LOOKUP_COPY, ORDER_STEPS } from '@/lib/content-data'

// Progress of a live order: vertical below md, horizontal from md. Cancelled orders show a banner instead.
export function OrderStepper({ status }: { status: string }) {
  const at = ORDER_STEPS.findIndex((s) => s.status === status)
  const last = ORDER_STEPS.length - 1

  return (
    <ol aria-label={ORDER_LOOKUP_COPY.progressAria} className="m-0 flex list-none flex-col p-0 md:flex-row">
      {ORDER_STEPS.map((step, i) => {
        const done = i < at
        const now = i === at
        const reached = done || now
        return (
          <li
            key={step.status}
            aria-current={now ? 'step' : undefined}
            className={`relative flex flex-1 flex-row items-center gap-3 md:flex-col md:gap-2 md:text-center ${i < last ? 'pb-5 md:pb-0' : ''}`}
          >
            {i < last && (
              <>
                <span aria-hidden="true" className="absolute bottom-0 left-[17px] top-9 w-0.5 md:hidden" style={{ background: done ? 'var(--accent)' : 'var(--border)' }} />
                <span
                  aria-hidden="true"
                  className="absolute top-[17px] hidden h-0.5 md:block"
                  style={{ left: 'calc(50% + 22px)', width: 'calc(100% - 44px)', background: done ? 'var(--accent)' : 'var(--border)' }}
                />
              </>
            )}
            <span
              aria-hidden="true"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[16px] font-bold"
              style={{
                background: reached ? 'var(--accent)' : 'var(--bg-card)',
                color: reached ? 'var(--on-accent, var(--primitive-ivory-50))' : 'var(--text-secondary)',
                border: reached ? 'none' : '2px solid var(--border-control)',
                boxShadow: now ? '0 0 0 4px var(--accent-subtle)' : undefined,
              }}
            >
              {done ? '✓' : i + 1}
            </span>
            <span className={`text-[16px] leading-[22px] ${now ? 'font-bold text-[var(--accent)]' : ''}`}>{step.label}</span>
          </li>
        )
      })}
    </ol>
  )
}
