'use client'

import Link from 'next/link'
import useSWR from 'swr'
import { ContentPageShell } from '@/components/content/ContentPageShell'
import { Container } from '@/components/layout/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { HOTLINE, HOTLINE_TEL, SOCIAL_LINKS } from '@/lib/constants'
import { formatPhone } from '@/lib/format'
import { giftOccasions, metaList } from '@/lib/listing-occasions'
import { fetchQuickProducts } from '@/lib/product-list'
import { SWR_KEYS } from '@/lib/swr-keys'

export default function NotFoundPage() {
  const { data: products = [] } = useSWR(SWR_KEYS.quickProducts, fetchQuickProducts)
  return (
    <ContentPageShell topTitle="Không tìm thấy trang" crumbs={[]}>
      <Container className="pt-6 text-center md:pt-8">
        <div className="text-[16px] font-bold text-[var(--accent)]">Lỗi 404</div>
        <h1 className="my-2 text-[22px] font-semibold leading-[1.35] md:text-[34px]">Không tìm thấy trang</h1>
        <p className="mx-auto mt-0 mb-4 max-w-[520px] text-[16px] leading-[1.6] text-[var(--text-secondary)]">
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
            Gọi {formatPhone(HOTLINE)}
          </a>
        </div>
      </Container>
      <Container className="mt-10 md:mt-12 lg:mt-8">
        <SectionTitle title="Tranh theo dịp" />
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-4">
          {giftOccasions(products).map((o) => (
            <Link
              key={o.id}
              href={`/products?occasion=${o.id}`}
              className="dd-card block min-h-16 p-3"
            >
              <span className="block text-[16px] font-semibold">{o.label}</span>
              <span className="text-[16px] text-[var(--text-muted-strong)]">{metaList(o)}</span>
            </Link>
          ))}
        </div>
      </Container>
    </ContentPageShell>
  )
}
