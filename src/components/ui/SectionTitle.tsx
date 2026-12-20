import Link from 'next/link'
import { TitleRule } from '@/components/theme/seasonal/TitleRule'

interface SectionTitleProps {
  /** Not rendered: the dense design drops the decorative eyebrow line. */
  eyebrow?: string
  title: string
  action?: { label: string; href: string }
  light?: boolean
}

export function SectionTitle({ title, action, light = false }: SectionTitleProps) {
  return (
    <div className="mb-1 flex min-h-11 items-center justify-between gap-3 md:mb-2">
      <h2
        className="dd-sec-title m-0 min-w-0 text-[22px] font-semibold leading-[30px]"
        style={{ color: light ? 'var(--text-on-dark)' : 'var(--text-primary)' }}
      >
        {title}
      </h2>
      {/* seasonal themes only (renders nothing otherwise) */}
      <TitleRule />
      {action ? (
        <Link
          href={action.href}
          className="dd-link text-[14px] font-semibold"
          style={{ color: light ? 'var(--gold)' : 'var(--accent)' }}
        >
          {action.label.replace(/\s*→$/, '')} →
        </Link>
      ) : null}
    </div>
  )
}
