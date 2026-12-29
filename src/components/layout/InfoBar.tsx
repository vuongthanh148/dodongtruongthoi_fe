import Link from 'next/link'
import { FxToggle } from '@/components/theme/seasonal/FxToggle'
import { Container } from '@/components/layout/Container'
import { HOTLINE, HOTLINE_TEL } from '@/lib/constants'
import { formatPhone } from '@/lib/format'

export function InfoBar() {
  return (
    <div className="dd-bar on-dark bg-[var(--bg-dark)] text-[12px] text-[var(--text-on-dark)] min-[372px]:text-[13px] md:text-[14px]">
      <Container className="flex min-h-7 items-center justify-center gap-3 md:min-h-11 md:justify-between">
        {/* One line at every width: very small phones leave the district out (owner's decision). */}
        <span className="whitespace-nowrap">Làng nghề Đại Bái, <span className="max-[344px]:hidden">Gia Bình, </span>Bắc Ninh · Mở cửa cả ngày</span>
        <span className="hidden items-center gap-6 whitespace-nowrap md:flex">
          <Link href="/orders" className="dd-link hidden lg:inline-flex">
            Tra cứu đơn
          </Link>
          <Link href="/how-to-buy" className="dd-link hidden lg:inline-flex">
            Hướng dẫn mua hàng
          </Link>
          <FxToggle className="dd-link" />
          <a href={HOTLINE_TEL} className="dd-link font-bold text-[var(--gold)]">
            Hotline {formatPhone(HOTLINE)}
          </a>
        </span>
      </Container>
    </div>
  )
}
