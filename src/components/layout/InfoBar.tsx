import Link from 'next/link'
import { Container } from '@/components/layout/Container'
import { HOTLINE, SOCIAL_LINKS } from '@/lib/constants'
import { formatPhone } from '@/lib/format'

export function InfoBar() {
  return (
    <div className="bg-[var(--bg-dark)] text-[12px] text-[var(--text-on-dark)] md:text-[13px]">
      <Container className="flex min-h-8 items-center justify-center gap-3 md:min-h-11 md:justify-between">
        <span className="md:whitespace-nowrap">Làng nghề Đại Bái, Gia Bình, Bắc Ninh · Mở cửa cả ngày</span>
        <span className="hidden items-center gap-6 whitespace-nowrap md:flex">
          <Link href="/orders" className="dd-link hidden lg:inline-flex">
            Tra cứu đơn
          </Link>
          <Link href="/huong-dan-mua-hang" className="dd-link hidden lg:inline-flex">
            Hướng dẫn mua hàng
          </Link>
          <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" className="dd-link font-bold text-[var(--gold)]">
            Zalo {formatPhone(HOTLINE)}
          </a>
        </span>
      </Container>
    </div>
  )
}
