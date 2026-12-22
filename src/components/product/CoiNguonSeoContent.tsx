import Link from 'next/link'
import { SOCIAL_LINKS } from '@/lib/constants'
import { COI_NGUON_SEO } from '@/lib/coi-nguon-seo'

const bodyCls = 'm-0 max-w-[640px] text-[15px] leading-[1.75] text-[var(--text-primary)] md:text-[16px]'
const h2Cls = 'm-0 text-[19px] md:text-[22px]'
const h2Style = { fontFamily: 'var(--font-body)', fontWeight: 600, lineHeight: 1.3, color: 'var(--text-primary)' } as const
const linkStyle = { color: 'var(--accent)', textDecoration: 'underline' } as const
const cell = { padding: '8px 10px', borderBottom: '1px solid var(--border, #e6dccb)', textAlign: 'left', fontSize: 14 } as const

// Wraps the first occurrence of `phrase` in `text` with a link; text is otherwise untouched.
function withLink(text: string, phrase: string, link: React.ReactNode): React.ReactNode {
  const i = text.indexOf(phrase)
  if (i < 0) return text
  return (
    <>
      {text.slice(0, i)}
      {link}
      {text.slice(i + phrase.length)}
    </>
  )
}

const CRAFT = 'làng nghề Đại Bái'
const ZALO = 'Zalo 0912.015.596'

// Server-rendered SEO copy for the Cội Nguồn Quê Hương product page ("Mô tả" tab).
export function CoiNguonSeoContent() {
  const { lead, sections, faq } = COI_NGUON_SEO
  const craftIndex = lead.findIndex((para) => para.includes(CRAFT))
  return (
    <div className="flex flex-col gap-4">
      {lead.map((para, i) => {
        const hasCraft = i === craftIndex
        return (
          <p key={i} className={bodyCls}>
            {hasCraft
              ? withLink(para, CRAFT, <Link href="/craft-village" style={linkStyle}>{CRAFT}</Link>)
              : para}
          </p>
        )
      })}
      {sections.map((section) => (
        <section key={section.heading} className="mt-3 flex flex-col gap-3">
          <h2 className={h2Cls} style={h2Style}>{section.heading}</h2>
          {section.blocks.map((block, i) =>
            block.type === 'table' ? (
              <div key={i} className="overflow-x-auto">
                <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 420 }}>
                  <caption style={{ textAlign: 'left', fontSize: 14, color: 'var(--text-primary)', paddingBottom: 6 }}>{block.caption}</caption>
                  <thead>
                    <tr>{block.head.map((h) => <th key={h} style={cell}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row) => (
                      <tr key={row[0]}>{row.map((c, j) => <td key={j} style={cell}>{c}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p key={i} className={bodyCls}>
                {section.heading === 'Liên hệ đặt tranh' && block.text.includes(ZALO)
                  ? withLink(block.text, ZALO, <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" style={linkStyle}>{ZALO}</a>)
                  : block.text}
              </p>
            )
          )}
        </section>
      ))}
      <section className="mt-3 flex flex-col gap-3">
        <h2 className={h2Cls} style={h2Style}>Câu hỏi thường gặp</h2>
        {faq.map((item) => (
          <div key={item.q}>
            <h3 className="m-0 text-base" style={{ ...h2Style, fontSize: 16 }}>{item.q}</h3>
            <p className={`${bodyCls} mt-1.5`}>{item.a}</p>
          </div>
        ))}
      </section>
      <ul className="m-0 flex flex-col gap-2 p-0 pl-5 text-[15px] md:text-[16px]">
        <li><Link href="/guides/chon-tranh-coi-nguon" style={{ ...linkStyle, fontWeight: 600 }}>cách chọn tranh đồng Cội Nguồn Quê Hương</Link></li>
        <li><Link href="/products/vinh-quy-bai-to" style={{ ...linkStyle, fontWeight: 600 }}>Vinh Quy Bái Tổ</Link></li>
        <li><Link href="/products/ngoc-duong-phu-quy" style={{ ...linkStyle, fontWeight: 600 }}>Ngọc Đường Phú Quý</Link></li>
      </ul>
    </div>
  )
}
