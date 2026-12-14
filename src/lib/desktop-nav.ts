export interface DeskNavLink {
  id: string
  name: string
  href: string
  hasDropdown?: boolean
}

export interface MegaMenuItem {
  label: string
  href: string
}

export interface MegaMenuGroup {
  title: string
  badge?: string
  allLabel: string
  allHref: string
  items: MegaMenuItem[]
  note?: string
}

export const DESK_NAV_LINKS: DeskNavLink[] = [
  { id: 'products', name: 'Tất cả sản phẩm', href: '/products', hasDropdown: true },
  { id: 'coinguon', name: 'Tranh Cội Nguồn', href: '/tranh-dong-coi-nguon' },
  { id: 'craft', name: 'Giới thiệu', href: '/lang-nghe' },
  { id: 'blog', name: 'Cẩm nang', href: '/cam-nang' },
  { id: 'contact', name: 'Liên hệ', href: '/lien-he' },
]

// Mega-menu: only what the shop sells. Empty categories (trống đồng, đồ thờ cúng, ...) are not listed.
export const MEGA_MENU_GROUPS: MegaMenuGroup[] = [
  {
    title: 'Tranh đồng',
    allLabel: 'Tất cả tranh đồng',
    allHref: '/products',
    items: [
      { label: 'Cội Nguồn Quê Hương', href: '/tranh-dong-coi-nguon' },
      { label: 'Mã Đáo Thành Công', href: '/products/ma-dao-thanh-cong' },
      { label: 'Thuận Buồm Xuôi Gió', href: '/products/thuan-buom-xuoi-gio' },
      { label: 'Chim Công', href: '/products/chim-cong' },
      { label: 'Bữa Tiệc Ly', href: '/products/bua-tiec-ly' },
      { label: 'Vinh Quy Bái Tổ', href: '/products/vinh-quy-bai-to' },
      { label: 'Ngọc Đường Phú Quý', href: '/products/ngoc-duong-phu-quy' },
    ],
  },
  {
    title: 'Quà tặng',
    allLabel: 'Nhờ tư vấn quà tặng',
    allHref: '/lien-he',
    items: [{ label: 'Khắc tên, khắc logo theo yêu cầu', href: '/lien-he' }],
    note: 'Quà tân gia, quà biếu bố mẹ, quà doanh nghiệp',
  },
]
