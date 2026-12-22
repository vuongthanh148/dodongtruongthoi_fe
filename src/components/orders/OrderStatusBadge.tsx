import { ORDER_STATUS_LABELS } from '@/lib/content-data'

// Status pill: ● while the order is in progress, ✓ when done, ✕ when cancelled.
const MARK: Record<string, string> = { completed: '✓', cancelled: '✕' }
const TONE: Record<string, { background: string; color: string }> = {
  completed: { background: 'var(--color-success-subtle)', color: 'var(--color-success)' },
  cancelled: { background: 'var(--accent-subtle)', color: 'var(--accent)' },
}

export function OrderStatusBadge({ status }: { status: string }) {
  const tone = TONE[status] ?? { background: 'var(--gold-subtle)', color: 'var(--text-primary)' }
  return (
    <span
      className="inline-flex w-fit items-center whitespace-nowrap rounded-full border border-[var(--border)] px-3 py-1 text-[14px] font-bold"
      style={tone}
    >
      {MARK[status] ?? '●'} {ORDER_STATUS_LABELS[status] ?? status}
    </span>
  )
}
