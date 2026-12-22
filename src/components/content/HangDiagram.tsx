import { HANG_ARTICLE } from '@/lib/blog-how-to-hang'

// Hanging diagram, ported from HangDiagram in the approved design. A drawing: its colours are fixed on purpose
// (like the living-room drawing), so it reads the same in every theme.
const T = { fontSize: 15, fontWeight: 600, fill: '#3a2417' } as const
const L = { stroke: '#8a1a14', strokeWidth: 1.2, fill: 'none' } as const

export function HangDiagram() {
  return (
    <figure className="m-0">
      <svg
        viewBox="0 0 400 300"
        role="img"
        aria-label={HANG_ARTICLE.height.diagramLabel}
        className="block w-full max-w-[560px] rounded-lg border border-[var(--border-gold)]"
        style={{ fontFamily: 'var(--font-body)' }}
      >
        <rect width="400" height="300" fill="#f6ecd9" />
        <rect y="272" width="400" height="28" fill="#d9c7a8" />
        <path d="M0 272h400" stroke="#b39a72" />
        <image href="/room/coi-nguon-que-huong.jpg" x="87" y="37" width="226" height="121" preserveAspectRatio="none" />
        <path d="M200 20v146" stroke="#8a1a14" strokeWidth="1.2" strokeDasharray="5 4" />
        {[135, 265].map((x) => (
          <g key={x}>
            <circle cx={x} cy="45" r="7" fill="#fffdf7" stroke="#8a1a14" strokeWidth="2.5" />
            <circle cx={x} cy="45" r="2.2" fill="#8a1a14" />
          </g>
        ))}
        <path d="M135 24h130M135 19v10M265 19v10" {...L} />
        <rect x="146" y="6" width="108" height="20" rx="10" fill="#fffaf0" />
        <text x="200" y="21" textAnchor="middle" {...T}>
          Hai điểm treo
        </text>
        <path d="M112 252h8v20h-6zM280 252h8l-2 20h-6z" fill="#5a3018" />
        <rect x="112" y="187" width="176" height="54" rx="7" fill="#7f4a27" stroke="#3f2213" />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={119 + i * 54} y="193" width="54" height="37" rx="7" fill="#f1e7d5" stroke="#b9a27c" />
        ))}
        <rect x="116" y="228" width="168" height="16" rx="5" fill="#f1e7d5" stroke="#b9a27c" />
        <rect x="110" y="244" width="180" height="8" rx="2" fill="#7f4a27" stroke="#3f2213" />
        <path d="M330 158v29M325 158h10M325 187h10" {...L} />
        <path d="M313 158h12M290 187h35" stroke="#8a1a14" strokeWidth=".8" strokeDasharray="3 3" />
        <text x="334" y="178" {...T}>
          ≥ 20 cm
        </text>
        <text x="200" y="291" textAnchor="middle" {...T} fontWeight="400">
          Sàn nhà
        </text>
      </svg>
      <figcaption className="mt-2 text-[14px] text-[var(--text-muted-strong)]">{HANG_ARTICLE.height.caption}</figcaption>
    </figure>
  )
}
