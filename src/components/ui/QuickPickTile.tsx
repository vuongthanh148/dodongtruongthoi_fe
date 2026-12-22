import { SOCIAL_LINKS } from '@/lib/constants'

const ROWS = [
  ['Tặng bố mẹ', 'Cội Nguồn, Ngọc Đường'],
  ['Biếu sếp', 'Mã Đáo, Thuận Buồm'],
  ['Tân gia', 'Cội Nguồn, Chim Công'],
]

export function QuickPickTile({ className = '' }: { className?: string }) {
  return (
    <div className={`flex flex-col justify-between gap-2 rounded-lg border-[1.5px] border-dashed border-[var(--accent)] p-3 md:gap-3 md:p-4 ${className}`}>
      <span className="font-heading text-[14px] font-semibold leading-snug md:text-[22px]">Chọn nhanh theo dịp</span>
      <ul className="m-0 list-none p-0">
        {ROWS.map(([k, v]) => (
          <li key={k} className="border-t border-[var(--border-soft)] py-1 text-[12px] leading-snug md:py-1.5 md:text-[13px]">
            <b>{k}:</b> {v}
          </li>
        ))}
      </ul>
      <span className="hidden text-[13px] leading-normal text-[var(--text-secondary)] md:block">Gửi ảnh chỗ treo qua Zalo, shop gợi ý kích thước tranh.</span>
      <a href={SOCIAL_LINKS.zalo} target="_blank" rel="noreferrer" className="dd-btn">
        Nhắn Zalo
      </a>
    </div>
  )
}
