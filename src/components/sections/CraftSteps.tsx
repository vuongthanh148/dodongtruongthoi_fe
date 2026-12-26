import { CRAFT_STEPS, type StepShape } from '@/lib/content-data'

// The 8 steps of making a pressed-relief painting: dark lacquer badges with a gold ring, joined by a gold thread.
// lg = 4 x 2 in a bordered card, tablet = 4 x 2 without the card, phone = vertical timeline. Breakpoints are CSS only.
// Badge 56px (44px on phone); the thread between badges is 2px, centred on the badge.
function Shape({ s }: { s: StepShape }) {
  if ('d' in s) return <path d={s.d} />
  return <rect x={s.x} y={s.y} width={s.width} height={s.height} rx={s.rx} />
}

export function CraftSteps({ className = '' }: { className?: string }) {
  const last = CRAFT_STEPS.length - 1
  return (
    <ol
      aria-label="Quy trình chế tác"
      className={`m-0 mt-4 grid list-none grid-cols-1 p-0 md:mt-5 md:grid-cols-4 md:gap-y-8 md:px-4 md:pb-6 md:pt-7 lg:rounded-lg lg:border lg:border-[var(--border-gold)] lg:bg-[var(--bg-card)] ${className}`}
    >
      {CRAFT_STEPS.map((step, i) => {
        // The thread leads to the next badge: none after the last step, none at the end of a row on md+.
        const thread = i === last ? 'hidden' : i % 4 === 3 ? 'md:hidden' : ''
        return (
          <li key={step.title} className={`relative flex items-start gap-3 md:flex-col md:items-center md:gap-2.5 md:px-2.5 md:pb-0 md:text-center ${i === last ? '' : 'pb-3 md:pb-0'}`}>
            <span
              aria-hidden="true"
              className={`absolute bg-[var(--gold)] opacity-60 left-[17px] top-[38px] bottom-0.5 w-0.5 md:bottom-auto md:left-[calc(50%_+_36px)] md:top-[27px] md:h-0.5 md:w-[calc(100%_-_72px)] ${thread}`}
            />
            <span
              aria-hidden="true"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-[var(--gold)] bg-[var(--bg-dark)] shadow-[inset_0_0_0_3px_var(--bg-dark),inset_0_0_0_4px_rgba(214,174,99,0.45)] md:h-14 md:w-14"
              style={{ backgroundImage: 'var(--surface-sheen, none)' }}
            >
              <svg className="h-[18px] w-[18px] md:h-[26px] md:w-[26px]" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                {step.icon.map((s, k) => (
                  <Shape key={k} s={s} />
                ))}
              </svg>
            </span>
            <span className="min-w-0">
              <span className="block font-heading text-body font-semibold leading-5 text-[var(--accent)] md:leading-[22px] [font-variant-numeric:lining-nums]">
                {i + 1}. {step.title}
              </span>
              <span className="mt-0.5 block text-[14px] leading-5 text-[var(--text-secondary)]">{step.body}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
