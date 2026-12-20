import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ContentPageShell } from '@/components/content/ContentPageShell'
import { Container } from '@/components/layout/Container'
import { ReadColumn } from '@/components/layout/ReadColumn'
import { HOTLINE, HOTLINE_TEL, SITE_NAME, SITE_URL, SOCIAL_LINKS } from '@/lib/constants'
import {
  COI_NGUON_FACTS,
  COI_NGUON_FAQ,
  COI_NGUON_HIGH_VND,
  COI_NGUON_LOW_VND,
  COI_NGUON_PRICES,
  COI_NGUON_SIZES,
  COI_NGUON_SIZE_NOTES,
  COI_NGUON_UPDATED,
  COI_NGUON_UPDATED_VI,
  formatMillion,
} from '@/lib/coi-nguon'
import { JsonLd, breadcrumbJsonLd, faqJsonLd, pageMeta } from '@/lib/seo'

const PATH = '/coi-nguon'
const PRODUCT_PATH = '/products/coi-nguon-que-huong'
const TITLE = 'Tranh đồng Cội Nguồn Quê Hương: bảng giá, kích thước, bảo hành'

export const metadata: Metadata = pageMeta({
  title: `${TITLE} | ${SITE_NAME}`,
  description: `Tranh đồng Cội Nguồn Quê Hương chế tác thủ công tại làng nghề Đại Bái. Giá từ ${formatMillion(5)}, 3 cỡ chuẩn, khung gỗ sồi, hương đá, lim. Bảo hành nền đồng trọn đời, miễn phí giao hàng toàn quốc.`,
  path: PATH,
  image: '/chim-lac.png',
})

const body = { lineHeight: 1.75, color: 'var(--text-secondary)', textWrap: 'pretty' } as const
const h2 = { fontFamily: 'var(--font-body)', fontWeight: 600, lineHeight: 1.3, color: 'var(--text-primary)' } as const
const cell = { padding: '8px 10px', borderBottom: '1px solid var(--border, #e6dccb)', textAlign: 'left', fontSize: 14 } as const

export default function CoiNguonPage() {
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Tranh đồng Cội Nguồn Quê Hương',
    description:
      'Tranh đồng Cội Nguồn Quê Hương chế tác thủ công tại làng nghề Đại Bái, Bắc Ninh. Ba cỡ chuẩn, khung gỗ sồi, hương đá hoặc lim, đồng vàng hoặc đồng đỏ.',
    image: [`${SITE_URL}/chim-lac.png`],
    url: `${SITE_URL}${PATH}`,
    brand: { '@type': 'Brand', name: SITE_NAME },
    material: 'Đồng',
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'VND',
      lowPrice: COI_NGUON_LOW_VND,
      highPrice: COI_NGUON_HIGH_VND,
      offerCount: COI_NGUON_PRICES.length * COI_NGUON_SIZES.length,
      seller: { '@type': 'Organization', name: SITE_NAME },
      url: `${SITE_URL}${PATH}`,
    },
  }

  return (
    <ContentPageShell
      topTitle="Tranh đồng Cội Nguồn"
      crumbs={[{ label: 'Trang chủ', href: '/' }, { label: 'Tranh đồng Cội Nguồn Quê Hương' }]}
      withVisit={false}
    >
      <JsonLd data={productJsonLd} />
      <JsonLd data={faqJsonLd(COI_NGUON_FAQ)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Trang chủ', path: '/' },
          { name: 'Tranh đồng Cội Nguồn Quê Hương', path: PATH },
        ])}
      />
      <Container className="w-full pb-8 md:pb-10">
        <ReadColumn>
          <h1
            className="text-[22px] md:text-[28px]"
            style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, lineHeight: 1.15, margin: 0, color: 'var(--text-primary)', textWrap: 'balance' }}
          >
            Tranh đồng Cội Nguồn Quê Hương
          </h1>
          <p className="mb-0 mt-4 text-[15px] md:text-base" style={body}>
            Tranh đồng Cội Nguồn Quê Hương được chế tác thủ công tại làng nghề đúc đồng Đại Bái (Gia Bình, Bắc Ninh). Trang này
            tóm tắt kích thước, khung, loại đồng, bảo hành và giá niêm yết để bạn so sánh trước khi chọn. Giá cập nhật ngày{' '}
            <time dateTime={COI_NGUON_UPDATED}>{COI_NGUON_UPDATED_VI}</time>.
          </p>

          <div className="mt-5 overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--bg-card)]">
            <Link href={PRODUCT_PATH} className="block">
              <Image
                src="/lang-nghe/coi-nguon-phong-khach.jpg"
                alt="Tranh đồng Cội Nguồn Quê Hương treo phòng khách"
                width={1200}
                height={506}
                preload
                sizes="(min-width: 800px) 760px, 100vw"
                className="block h-auto w-full"
              />
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
              <p className="m-0">
                <span className="block text-sm text-[var(--text-secondary)]">Giá niêm yết</span>
                <span className="price-num block text-[22px] leading-tight">
                  {COI_NGUON_LOW_VND / 1_000_000} – {formatMillion(COI_NGUON_HIGH_VND / 1_000_000)}
                </span>
              </p>
              <Link href={PRODUCT_PATH} className="dd-btn dd-btn-solid">
                Xem sản phẩm
              </Link>
            </div>
          </div>

          <section className="mt-6">
            <h2 className="m-0 text-[19px] md:text-[22px]" style={h2}>
              Thông tin chính
            </h2>
            <dl className="m-0 mt-3">
              {COI_NGUON_FACTS.map((f) => (
                <div key={f.label} className="grid gap-1 py-2 md:grid-cols-[180px_1fr] md:gap-4" style={{ borderTop: '1px solid var(--border, #e6dccb)' }}>
                  <dt style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{f.label}</dt>
                  <dd style={{ margin: 0, ...body }}>{f.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="mt-6">
            <h2 className="m-0 text-[19px] md:text-[22px]" style={h2}>
              Bảng giá tranh đồng Cội Nguồn (triệu đồng)
            </h2>
            <div className="mt-3 overflow-x-auto">
              <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 560 }}>
                <caption style={{ textAlign: 'left', fontSize: 13, color: 'var(--text-muted)', paddingBottom: 6 }}>
                  Giá niêm yết theo khung, nét chạm, loại đồng và cỡ. Cập nhật {COI_NGUON_UPDATED_VI}.
                </caption>
                <thead>
                  <tr>
                    <th style={cell}>Khung</th>
                    <th style={cell}>Nét chạm</th>
                    <th style={cell}>Đồng</th>
                    {COI_NGUON_SIZES.map((s) => (
                      <th key={s} style={cell} title={COI_NGUON_SIZE_NOTES[s]}>
                        {s}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COI_NGUON_PRICES.map((row) => (
                    <tr key={`${row.frame}-${row.tier}-${row.copper}`}>
                      <td style={cell}>{row.frame}</td>
                      <td style={cell}>{row.tier}</td>
                      <td style={cell}>{row.copper}</td>
                      {COI_NGUON_SIZES.map((s) => (
                        <td key={s} style={cell}>
                          {formatMillion(row.prices[s])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mb-0 mt-3 text-sm" style={{ color: 'var(--text-muted)' }}>
              Cỡ 127x237 là 1m27 x 2m37, cỡ 155x255 là 1m55 x 2m55. Cỡ riêng không có trong bảng: gửi kích thước để nhân viên kiểm tra giá và khả năng làm.
            </p>
          </section>

          <section className="mt-6">
            <h2 className="m-0 text-[19px] md:text-[22px]" style={h2}>
              Câu hỏi thường gặp
            </h2>
            {COI_NGUON_FAQ.map((item) => (
              <div key={item.q} className="mt-4">
                <h3 className="m-0 text-base" style={{ ...h2, fontSize: 16 }}>
                  {item.q}
                </h3>
                <p className="mb-0 mt-1.5 text-[15px] md:text-base" style={body}>
                  {item.a}
                </p>
              </div>
            ))}
          </section>

          <section className="mt-6">
            <h2 className="m-0 text-[19px] md:text-[22px]" style={h2}>
              Đặt mua hoặc nhờ tư vấn
            </h2>
            <p className="mb-0 mt-2.5 text-[15px] md:text-base" style={body}>
              Gọi <a href={HOTLINE_TEL} style={{ textDecoration: 'underline' }}>{HOTLINE}</a>, nhắn{' '}
              <a href={SOCIAL_LINKS.zalo} style={{ textDecoration: 'underline' }}>Zalo</a> hoặc xem{' '}
              <Link href="/contact" style={{ textDecoration: 'underline' }}>địa chỉ xưởng và showroom</Link>. Xem thêm{' '}
              <Link href="/products" style={{ textDecoration: 'underline' }}>toàn bộ sản phẩm</Link> và{' '}
              <Link href="/craft-village" style={{ textDecoration: 'underline' }}>làng nghề Đại Bái</Link>.
            </p>
          </section>
        </ReadColumn>
      </Container>
    </ContentPageShell>
  )
}
