'use client'

import { usePathname } from 'next/navigation'
import { IconPhone } from '@/components/icons'
import { HOTLINE, HOTLINE_TEL, SOCIAL_LINKS } from '@/lib/constants'
import { formatPhone } from '@/lib/format'

// Pages whose own content has the contact buttons: a product page and /contact.
const OWN_CONTACT = /^\/(products\/[^/]+|contact)\/?$/

// Desktop: floating Zalo and call buttons, except on OWN_CONTACT. Mobile and tablet: fixed call/Zalo bar.
export function ContactBubbles({ bar = true }: { bar?: boolean }) {
  const floating = !OWN_CONTACT.test(usePathname() ?? '')
  const round = 'focus-float grid h-12 w-12 place-items-center rounded-full text-[14px] font-bold text-white shadow-[0_6px_18px_rgba(20,14,9,0.3)]'
  return (
    <>
      {floating && <div data-contact-float="" className="fixed right-2 bottom-6 z-[60] hidden flex-col gap-3 lg:flex">
        <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" aria-label="Nhắn Zalo" className={`${round} bg-[var(--brand-zalo)]`}>
          Zalo
        </a>
        <a href={HOTLINE_TEL} aria-label={`Hotline ${formatPhone(HOTLINE)}`} className={`${round} bg-[var(--accent)]`}>
          <IconPhone size={22} color="white" />
        </a>
      </div>}
      {bar && (
        <>
          <div className="h-[57px] md:h-16 lg:hidden" aria-hidden="true" />
          <div className="dd-callbar fixed inset-x-0 bottom-0 z-[60] grid grid-cols-2 gap-2 border-t border-[var(--border)] bg-[var(--bg-card)] px-4 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom,0px))] md:pt-2 md:pb-[calc(8px+env(safe-area-inset-bottom,0px))] lg:hidden">
            <a href={HOTLINE_TEL} className="dd-btn dd-btn-solid min-h-11 md:min-h-12 gap-1.5 whitespace-nowrap px-1 text-[13px] min-[370px]:text-[14px] min-[390px]:text-[15px] md:text-[16px]">
              <span className="shrink-0 max-[359px]:hidden">
                <IconPhone size={18} />
              </span>
              <span>
                <span className="md:hidden">Gọi</span>
                <span className="max-md:hidden">Hotline</span> {formatPhone(HOTLINE)}
              </span>
            </a>
            <a
              href={SOCIAL_LINKS.zalo}
              target="_blank"
              rel="noreferrer"
              className="dd-btn min-h-11 md:min-h-12 border-[var(--brand-zalo)] bg-[var(--brand-zalo)] text-white"
            >
              Nhắn Zalo
            </a>
          </div>
        </>
      )}
    </>
  )
}
