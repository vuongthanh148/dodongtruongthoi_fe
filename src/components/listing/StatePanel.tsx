import { HOTLINE, HOTLINE_TEL, SOCIAL_LINKS } from '@/lib/constants'
import { formatPhone } from '@/lib/format'
import { Skeleton } from '@/components/ui/Skeleton'

// Blank / error panel of the dense design (StatePage, "Blank"): round "?" or "!" mark (or the given icon), title, one line, actions.
export function StatePanel({
  tone,
  icon,
  title,
  text,
  children,
}: {
  tone?: 'error'
  icon?: React.ReactNode
  title: string
  text?: string
  children?: React.ReactNode
}) {
  return (
    <div
      role={tone === 'error' ? 'alert' : undefined}
      className={`dd-card flex flex-col items-center gap-3 px-4 py-8 text-center ${tone === 'error' ? 'border-[var(--accent)]' : ''}`}
    >
      <span
        aria-hidden="true"
        className="grid h-11 w-11 place-items-center rounded-full bg-[var(--accent-subtle)] text-[20px] md:text-[22px] font-bold text-[var(--accent)]"
      >
        {icon ?? (tone === 'error' ? '!' : '?')}
      </span>
      <h2 className="m-0 text-[20px] md:text-[22px] font-semibold leading-[1.35]">{title}</h2>
      {text ? <p className="m-0 max-w-[480px] text-body leading-[1.6] text-[var(--text-secondary)]">{text}</p> : null}
      {children}
    </div>
  )
}

export const PANEL_ACTIONS = 'flex flex-wrap justify-center gap-2'

/** "Gọi 0912.015.596" and "Nhắn Zalo". */
export function Contacts() {
  return (
    <div className={PANEL_ACTIONS}>
      <a href={HOTLINE_TEL} className="dd-btn dd-btn-solid">
        Gọi {formatPhone(HOTLINE)}
      </a>
      <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" className="dd-btn">
        Nhắn Zalo
      </a>
    </div>
  )
}

/** Loading grid of the dense design: two rows, 2 / 3 / 4 columns. */
export function CardSkeletonGrid() {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải"
      className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-4 lg:grid-cols-4"
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className={`dd-card flex flex-col gap-2 p-3 ${i >= 4 ? (i >= 6 ? 'hidden lg:flex' : 'hidden md:flex') : ''}`}
        >
          <Skeleton style={{ height: 120 }} />
          <Skeleton style={{ height: 16, width: '70%' }} />
          <Skeleton style={{ height: 16, width: '40%' }} />
        </div>
      ))}
    </div>
  )
}
