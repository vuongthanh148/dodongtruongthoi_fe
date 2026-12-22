'use client'

import Link from 'next/link'
import { ContentPageShell } from '@/components/content/ContentPageShell'
import { Container } from '@/components/layout/Container'
import { OccasionSection } from '@/components/sections/OccasionSection'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { HOTLINE, HOTLINE_TEL, SOCIAL_LINKS } from '@/lib/constants'
import { formatPhone } from '@/lib/format'

export default function NotFoundPage() {
  return (
    <ContentPageShell topTitle="Không tìm thấy trang" crumbs={[{ label: 'Trang chủ', href: '/' }, { label: 'Lỗi 404' }]}>
      <Container className="pt-4 text-center md:pt-8">
        <div className="text-[14px] font-bold text-[var(--accent)]">Lỗi 404</div>
        <h1 className="my-2 text-[22px] font-semibold leading-snug md:text-[34px]">Không tìm thấy trang này</h1>
        <p className="mx-auto mt-0 mb-4 max-w-[520px] text-[14px] leading-relaxed text-[var(--text-secondary)]">
          Đường dẫn có thể đã đổi hoặc gõ sai. Tìm tên tranh, hoặc chọn một lối đi bên dưới.
        </p>
        <form role="search" action="/products" className="mx-auto flex max-w-[520px] gap-2">
          <input
            type="search"
            name="q"
            aria-label="Tìm tranh"
            placeholder="Tên tranh, ví dụ: Mã Đáo"
            className="h-12 min-w-0 flex-1 rounded-[6px] border border-[var(--border-control)] bg-[var(--bg-card)] px-3 text-[16px]"
          />
          <button type="submit" className="dd-btn dd-btn-solid min-h-12">
            Tìm
          </button>
        </form>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Link href="/" className="dd-btn dd-btn-solid">
            Về trang chủ
          </Link>
          <Link href="/products" className="dd-btn">
            Tất cả sản phẩm
          </Link>
          <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" className="dd-btn">
            Nhắn Zalo
          </a>
          <a href={HOTLINE_TEL} className="dd-btn">
            Hotline {formatPhone(HOTLINE)}
          </a>
        </div>
      </Container>
      <Container className="mt-6 md:mt-8 max-lg:hidden">
        <SectionTitle title="Chọn theo dịp" />
      </Container>
      <OccasionSection variant="tiles" />
      <OccasionSection variant="list" />
    </ContentPageShell>
  )
}
