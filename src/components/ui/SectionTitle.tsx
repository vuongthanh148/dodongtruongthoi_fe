'use client'

import Link from 'next/link'
import { RuleGlyph, RuleLine } from '@/components/theme/seasonal/TitleRule'
import { useSeasonal } from '@/components/theme/seasonal/useSeasonal'

interface SectionTitleProps {
  /** Not rendered: the dense design drops the decorative eyebrow line. */
  eyebrow?: string
  title: string
  action?: { label: string; href: string }
  light?: boolean
  /** Extra classes for the action link, e.g. 'max-lg:hidden' to show it from lg only. */
  actionClassName?: string
  /** Extra classes for the whole row. */
  rowClassName?: string
}

// Seasonal themes: phone = title, one line fading to the right, link. md+ = [title + line] [glyph] [line + link] with
// the glyph in the exact centre column. Other themes: title and link only.
export function SectionTitle({ title, action, light = false, actionClassName = '', rowClassName = '' }: SectionTitleProps) {
  const art = useSeasonal()
  const cols = art
    ? 'grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)]'
    : 'grid-cols-[minmax(0,1fr)_auto]'
  return (
    <div className={`dd-sec-row ${action ? 'mb-0.5 min-h-11' : 'mb-3 min-h-0'} grid content-start md:mb-2 md:min-h-11 items-center gap-x-3 ${cols} ${rowClassName}`}>
      <div className="flex min-w-0 items-baseline gap-3">
        <h2
          className="dd-sec-title m-0 min-w-0 text-[18px] font-semibold leading-[24px] md:text-[22px] md:leading-[30px]"
          style={{ color: light ? 'var(--text-on-dark)' : 'var(--text-primary)' }}
        >
          {title}
        </h2>
        {art ? (
          <>
            <RuleLine dir="to left" className="md:hidden" />
            <RuleLine dir="to right" className="hidden md:block" />
          </>
        ) : null}
      </div>
      {art ? <RuleGlyph art={art} /> : null}
      {art || action ? (
        <div className="flex min-w-0 items-baseline gap-3">
          {art ? <RuleLine dir="to left" className="hidden md:block" /> : null}
          {action ? (
            <Link
              href={action.href}
              className={`dd-link text-[14px] font-semibold ${actionClassName}`}
              style={{ color: light ? 'var(--gold)' : 'var(--accent)' }}
            >
              {/* One child: the link is a flex box, which would drop the space before the arrow. */}
              <span>
                {action.label.replace(/\s*→$/, '')} <span aria-hidden="true">→</span>
              </span>
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
