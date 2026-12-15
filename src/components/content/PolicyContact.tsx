import { HOTLINE, HOTLINE_TEL, SOCIAL_LINKS } from '@/lib/constants'
import { formatPhone } from '@/lib/format'

export function PolicyContact() {
  return (
    <div className="flex flex-wrap gap-2">
      <a href={HOTLINE_TEL} className="dd-btn dd-btn-solid">
        Hotline {formatPhone(HOTLINE)}
      </a>
      <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" className="dd-btn">
        Nhắn Zalo
      </a>
    </div>
  )
}
