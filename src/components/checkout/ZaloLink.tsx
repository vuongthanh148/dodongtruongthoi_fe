import { CART_COPY } from '@/lib/content-data'
import { SOCIAL_LINKS } from '@/lib/constants'

// "Zalo" next to the order button in the phone and tablet bottom bar.
export function ZaloLink() {
  return (
    <a
      href={SOCIAL_LINKS.zalo}
      target="_blank"
      rel="noreferrer"
      aria-label={CART_COPY.zaloAria}
      className="dd-btn h-12 w-14 shrink-0 px-0"
    >
      {CART_COPY.zalo}
    </a>
  )
}
