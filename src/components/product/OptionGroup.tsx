import { VariantSwatch } from '@/components/ui/VariantSwatch'

export interface OptionItem {
  id: string
  label: string
  /** Second line: a price or a price difference. */
  sub?: string
  on: boolean
  disabled?: boolean
  onSelect: () => void
}

// Literal class names so Tailwind sees them: one equal column per button.
const COLS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
}

export function OptionGroup({ label, hint, items }: { label: string; hint?: string | null; items: OptionItem[] }) {
  return (
    <div role="group" aria-label={label}>
      <div className="mb-1 text-[14px] leading-5 md:text-[16px] md:leading-[24px] text-[var(--text-muted-strong)]">{label}</div>
      <div className={`grid gap-2 ${COLS[items.length] ?? 'grid-cols-3'}`}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.on}
            disabled={item.disabled}
            onClick={item.onSelect}
            className={`press press-wide min-h-11 min-w-0 md:min-h-12 cursor-pointer rounded-[6px] p-1 font-body text-body font-semibold leading-[18px] text-[var(--text-primary)] ${
              item.on
                ? 'border-2 border-[var(--accent)] bg-[var(--accent-subtle)]'
                : 'border border-[var(--border-control)] bg-[var(--bg-card)]'
            }`}
          >
            {item.label}
            {item.sub ? (
              <span className="block text-[13px] font-normal leading-[16px] md:text-[14px] text-[var(--text-secondary)]">{item.sub}</span>
            ) : null}
          </button>
        ))}
      </div>
      {hint ? <div className="mt-1 text-[14px] leading-[20px] text-[var(--text-secondary)]">{hint}</div> : null}
    </div>
  )
}

export interface SwatchItem {
  id: string
  label: string
  on: boolean
  onSelect: () => void
}

/** The colour option (bg_tone): round swatches, 44px targets. */
export function SwatchGroup({ label, hint, items }: { label: string; hint?: string | null; items: SwatchItem[] }) {
  return (
    <div role="group" aria-label={label}>
      <div className="mb-1 text-[14px] leading-5 md:text-[16px] md:leading-[24px] text-[var(--text-muted-strong)]">{label}</div>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={`${label}: ${item.label}`}
            aria-pressed={item.on}
            onClick={item.onSelect}
            className="press grid h-11 w-11 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0"
          >
            <VariantSwatch tone={item.id} size={30} active={item.on} />
          </button>
        ))}
      </div>
      {hint ? <div className="mt-1 text-[14px] leading-[20px] text-[var(--text-secondary)]">{hint}</div> : null}
    </div>
  )
}
