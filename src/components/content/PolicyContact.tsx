import { HOTLINE, HOTLINE_TEL, SOCIAL_LINKS } from '@/lib/constants'
import { formatPhone } from '@/lib/format'

// Two contact buttons. `prefix` is the word before the number: 'Hotline' on the policy index, 'Gọi' in side panels.
// `stack` puts them side by side on phones.
export function PolicyContact({ prefix = 'Hotline', stack = false }: { prefix?: string; stack?: boolean }) {
  return (
    <div className={`flex flex-wrap gap-2 ${stack ? 'max-md:grid max-md:grid-cols-1 min-[375px]:max-md:grid-cols-2 max-md:[&>a]:whitespace-nowrap max-md:[&>a]:px-1' : ''}`}>
      <a href={HOTLINE_TEL} className="dd-btn dd-btn-solid">
        {prefix} {formatPhone(HOTLINE)}
      </a>
      <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" className="dd-btn">
        Nhắn Zalo
      </a>
    </div>
  )
}
