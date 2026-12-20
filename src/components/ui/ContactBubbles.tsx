'use client'

import { IconPhone } from '@/components/icons'
import { HOTLINE, HOTLINE_TEL, SOCIAL_LINKS } from '@/lib/constants'
import { formatPhone } from '@/lib/format'

// Desktop: floating Zalo and call buttons. Mobile and tablet: fixed call/Zalo bar.
export function ContactBubbles({ bar = true }: { bar?: boolean }) {
  const round = 'grid h-12 w-12 place-items-center rounded-full text-[13px] font-bold text-white shadow-[0_6px_18px_rgba(20,14,9,0.3)]'
  return (
    <>
      <div className="fixed right-2 bottom-6 z-[60] hidden flex-col gap-3 lg:flex">
        <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" aria-label="Nhắn Zalo" className={`${round} bg-[var(--brand-zalo)]`}>
          Zalo
        </a>
        <a href={HOTLINE_TEL} aria-label={`Hotline ${formatPhone(HOTLINE)}`} className={`${round} bg-[var(--accent)]`}>
          <IconPhone size={22} color="white" />
        </a>
      </div>
      {bar && (
        <>
          <div className="h-[76px] lg:hidden" aria-hidden="true" />
          <div className="dd-callbar fixed inset-x-0 bottom-0 z-[60] grid grid-cols-2 gap-2.5 rounded-t-[22px] bg-[var(--bg-card)] px-3 pt-2.5 pb-3 shadow-[var(--shadow-bar)] lg:hidden">
            <a href={HOTLINE_TEL} className="dd-btn dd-btn-solid min-h-12 whitespace-nowrap px-2 text-[13px]">
              <IconPhone size={18} />
              Hotline {formatPhone(HOTLINE)}
            </a>
            <a
              href={SOCIAL_LINKS.zalo}
              target="_blank"
              rel="noreferrer"
              className="dd-btn min-h-12 border-[var(--brand-zalo)] bg-[var(--brand-zalo)] text-white"
            >
              Nhắn Zalo
            </a>
          </div>
        </>
      )}
    </>
  )
}
