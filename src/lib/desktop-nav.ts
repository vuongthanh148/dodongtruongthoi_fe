import { SHOW_ENGRAVE } from './features.ts'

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
  { id: 'craft', name: 'Giới thiệu', href: '/craft-village' },
  { id: 'blog', name: 'Cẩm nang', href: '/guides' },
  { id: 'contact', name: 'Liên hệ', href: '/contact' },
]

// Mega-menu: only what the shop sells. Empty categories (trống đồng, đồ thờ cúng, ...) are not listed.
export const MEGA_MENU_GROUPS: MegaMenuGroup[] = [
  {
    title: 'Tranh đồng',
    allLabel: 'Tất cả tranh đồng',
    allHref: '/products',
    items: [
      { label: 'Cội Nguồn Quê Hương', href: '/products/coi-nguon-que-huong' },
      { label: 'Mã Đáo Thành Công', href: '/products/ma-dao-thanh-cong' },
      { label: 'Thuận Buồm Xuôi Gió', href: '/products/thuan-buom-xuoi-gio' },
      { label: 'Ngọc Đường Phú Quý', href: '/products/chim-cong' },
      { label: 'Bữa Tiệc Ly', href: '/products/bua-tiec-ly' },
      { label: 'Vinh Quy Bái Tổ', href: '/products/vinh-quy-bai-to' },
      { label: 'Ngọc Đường Phú Quý nền đen', href: '/products/ngoc-duong-phu-quy' },
    ],
  },
  // Only engraving lives in this group, so it goes away with the flag.
  ...(SHOW_ENGRAVE
    ? [
      {
        title: 'Quà tặng',
        allLabel: 'Nhờ tư vấn quà tặng',
        allHref: '/contact',
        items: [{ label: 'Khắc tên, khắc logo theo yêu cầu', href: '/contact' }],
        note: 'Quà tân gia, quà biếu bố mẹ, quà doanh nghiệp',
      },
      ]
    : []),
]
