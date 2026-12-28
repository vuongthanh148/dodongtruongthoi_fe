import Link from 'next/link'
import { SOCIAL_LINKS } from '@/lib/constants'
import type { ProductSeoEntry } from '@/lib/product-seo'

// whitespace-pre-line: a "\n" in the text (poem, price list) is a line break.
const bodyCls = 'm-0 whitespace-pre-line max-w-[640px] text-[15px] leading-[1.75] text-[var(--text-primary)] md:text-[16px]'
const h2Cls = 'm-0 text-[17px] md:text-[22px]'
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

// Server-rendered approved text of one painting (lib/product-seo.ts), folded under its description.
export function ProductSeoContent({ seo, links }: Pick<ProductSeoEntry, 'seo' | 'links'>) {
  const { lead, sections, faq } = seo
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
                <table style={{ borderCollapse: 'collapse', width: '100%' }}>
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
        {links.map((link) => (
          <li key={link.href}><Link href={link.href} style={{ ...linkStyle, fontWeight: 600 }}>{link.label}</Link></li>
        ))}
      </ul>
    </div>
  )
}
