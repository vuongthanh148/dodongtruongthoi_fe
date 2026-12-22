import { HOTLINE, HOTLINE_TEL, SOCIAL_LINKS } from '@/lib/constants'
import { formatPhone } from '@/lib/format'

// Two contact buttons. `prefix` is the word before the number: 'Hotline' on the policy index, 'Gọi' in side panels.
// `stack` puts them in a column on phones.
export function PolicyContact({ prefix = 'Hotline', stack = false }: { prefix?: string; stack?: boolean }) {
  return (
    <div className={`flex flex-wrap gap-2 ${stack ? 'max-md:flex-col' : ''}`}>
      <a href={HOTLINE_TEL} className="dd-btn dd-btn-solid">
        {prefix} {formatPhone(HOTLINE)}
      </a>
      <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" className="dd-btn">
        Nhắn Zalo
      </a>
    </div>
  )
}
