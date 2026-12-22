import { DELIVERY_FREE_SHORT, INSTALL_SHORT } from '@/lib/delivery'

export function TrustBar() {
  const items = [
    { title: 'Nền đồng bảo hành trọn đời', subtitle: 'Khung gỗ bảo hành 10 năm' },
    { title: 'Chế tác thủ công', subtitle: 'Nghệ nhân làng Đại Bái' },
    { title: DELIVERY_FREE_SHORT, subtitle: 'Kiểm hàng rồi mới thanh toán' },
    { title: 'Hỗ trợ lắp đặt', subtitle: INSTALL_SHORT },
  ]

  return (
    <section
      className="mx-auto w-full lg:max-w-[1344px] grid grid-cols-2 md:grid-cols-4"
      style={{
        background: 'var(--bg-page)',
        borderTop: '1px solid var(--border)',
      }}
    >
      {items.map((item, index) => {
        // On mobile (2-column): left border on odd indices (1, 3)
        // On md+ (4-column): left border on every index except 0
        const mobileLeftBorder = index % 2 === 1 ? 'border-l' : 'border-l-0'
        const desktopLeftBorder = index > 0 ? 'md:border-l' : 'md:border-l-0'
        return (
          <div
            key={item.title}
            style={{
              padding: 'clamp(12px, 2vw, 16px) clamp(10px, 2vw, 20px)',
              borderBottom: '1px solid var(--border)',
              borderLeftColor: 'var(--border)',
            }}
            className={`${mobileLeftBorder} ${desktopLeftBorder}`}
          >
            <div
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(14px, 2vw, 16px)',
                fontWeight: 600,
                color: 'var(--text-primary)',
                lineHeight: 1.1,
                marginBottom: 2,
              }}
            >
              {item.title}
            </div>
            <div
              style={{
                fontSize: 'clamp(11.5px, 1.5vw, 13px)',
                color: 'var(--text-muted)',
                marginTop: 2,
                lineHeight: 1.3,
              }}
            >
              {item.subtitle}
            </div>
          </div>
        )
      })}
    </section>
  )
}