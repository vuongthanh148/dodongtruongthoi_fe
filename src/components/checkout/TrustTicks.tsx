import { TRUST_TICKS } from '@/lib/delivery'

/** The shop's delivery and warranty terms (lib/delivery.ts), word for word, beside the order. */
export function TrustTicks({ className = '' }: { className?: string }) {
  return (
    <ul data-trust-ticks="" className={`m-0 grid list-none gap-x-4 gap-y-1.5 p-0 text-body leading-6 ${className}`}>
      {TRUST_TICKS.map((line) => (
        <li key={line} className="flex gap-2">
          <span aria-hidden="true" className="text-[var(--accent)]">
            ✓
          </span>
          {line}
        </li>
      ))}
    </ul>
  )
}
