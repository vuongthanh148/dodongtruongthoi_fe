import { HOTLINE, HOTLINE_TEL, SOCIAL_LINKS } from '@/lib/constants'
import { ORDER_LOOKUP_COPY } from '@/lib/content-data'
import { formatPhone } from '@/lib/format'

// Gọi / Zalo pair used on the lock screen, the offline notice and the order detail.
export function ContactActions({ className }: { className?: string }) {
  return (
    <div className={`flex flex-col gap-2 sm:flex-row sm:flex-wrap ${className ?? ''}`}>
      <a href={HOTLINE_TEL} className="dd-btn dd-btn-solid">
        {ORDER_LOOKUP_COPY.callLabel(formatPhone(HOTLINE))}
      </a>
      <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" className="dd-btn">
        {ORDER_LOOKUP_COPY.zaloLabel}
      </a>
    </div>
  )
}
