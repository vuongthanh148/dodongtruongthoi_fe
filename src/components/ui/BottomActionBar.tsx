import Link from 'next/link'
import { cn } from '@/lib/utils'

interface BottomActionBarProps {
  totalLabel: string
  totalValue: React.ReactNode
  ctaLabel: string
  /** Renders the CTA as a link. Use this or the button props below. */
  ctaHref?: string
  ctaType?: 'button' | 'submit'
  /** Id of a form outside this bar that the submit button should submit. */
  ctaForm?: string
  ctaDisabled?: boolean
  ctaBusy?: boolean
  /** Plain button handler for the CTA (no form or link). */
  onCtaClick?: () => void
  /** Extra controls rendered before the CTA (for example a secondary button or a save toggle). */
  extraActions?: React.ReactNode
  /** Extra controls rendered after the CTA (for example a Zalo link). */
  trailingActions?: React.ReactNode
  /** Width from which the bar is hidden: 'md' (default: phone only) or 'lg' (phone and tablet). */
  hideFrom?: 'md' | 'lg'
  /** Larger text and 48px CTA (product page). */
  large?: boolean
}

const CTA_CLASS =
  'press press-wide flex h-[46px] shrink-0 items-center justify-center whitespace-nowrap rounded-[6px] bg-[var(--accent)] px-[18px] font-body text-[15px] font-semibold text-white no-underline'
const CTA_CLASS_LARGE =
  'press press-wide flex h-12 shrink-0 items-center justify-center whitespace-nowrap rounded-[6px] bg-[var(--accent)] px-4 font-body text-[16px] font-semibold text-white no-underline'

/**
 * Sticky order bar for mobile (sm only; md and up put the CTA in the buy box or
 * summary). Parent page must add bottom padding.
 */
export function BottomActionBar({
  totalLabel,
  totalValue,
  ctaLabel,
  ctaHref,
  ctaType = 'button',
  ctaForm,
  ctaDisabled = false,
  ctaBusy = false,
  onCtaClick,
  extraActions,
  trailingActions,
  hideFrom = 'md',
  large = false,
}: BottomActionBarProps) {
  const ctaClass = large ? CTA_CLASS_LARGE : CTA_CLASS
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 bg-[var(--bg-page)] ${hideFrom === 'lg' ? 'lg:hidden' : 'md:hidden'}`}
      style={{
        borderTop: '1px solid var(--border)',
        boxShadow: '0 -8px 20px -12px rgba(0,0,0,0.25)',
        padding: '10px 16px calc(10px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div className="min-w-0 flex-1">
        <div className={`${large ? 'text-[14px]' : 'text-[12px]'} leading-[1.3] text-[var(--text-muted-strong)]`}>{totalLabel}</div>
        <div className={`price-num truncate ${large ? 'text-[17px]' : 'text-[18px]'} leading-[1.2]`}>{totalValue}</div>
      </div>
      {extraActions}
      {ctaHref ? (
        <Link href={ctaHref} className={ctaClass}>
          {ctaLabel}
        </Link>
      ) : (
        <>
          <button
            type={ctaType}
            form={ctaForm}
            onClick={onCtaClick}
            disabled={ctaDisabled}
            aria-busy={ctaBusy}
            className={cn(ctaClass, ctaDisabled && 'cursor-not-allowed opacity-70')}
          >
            {ctaLabel}
          </button>
        </>
      )}
      {trailingActions}
    </div>
  )
}
