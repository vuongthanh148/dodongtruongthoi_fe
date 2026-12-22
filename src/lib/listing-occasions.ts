// One list of occasions ("dịp"). The home page (tiles on lg, links below lg, the "Tranh theo dịp" quick-pick tile),
// the chip row on /products and (later) "Tranh cùng dịp" on a product page all read it. Pure data (no imports) so
// it can be unit-tested with `node --test`. Source: OCC in the approved design (home-dense.jsx).
// `ids: null` means every product. The product ids per occasion are an editorial choice, not CMS data.

export interface Occasion {
  /** Used in the URL: /products?dip=<id>. */
  id: string
  label: string
  /** The paintings, shown under the label ("Cội Nguồn · Chim Công"). */
  meta: string
  ids: string[] | null
  /** A guide that fits the occasion. */
  guide?: { title: string; href: string }
}

export const ALL_OCCASION: Occasion = { id: 'all', label: 'Tất cả', meta: '', ids: null }

/** The four real occasions, in display order. */
export const DIPS: Occasion[] = [
  {
    id: 'tan-gia',
    label: 'Quà tân gia',
    meta: 'Cội Nguồn · Chim Công',
    ids: ['coi-nguon-que-huong', 'chim-cong'],
    guide: { title: 'Tân gia tặng gì cho sang mà bền?', href: '/guides/qua-tan-gia-tranh-dong' },
  },
  {
    id: 'phong-tho',
    label: 'Tranh phòng thờ',
    meta: 'Vinh Quy · Cội Nguồn',
    ids: ['vinh-quy-bai-to', 'coi-nguon-que-huong'],
    guide: { title: 'Ý nghĩa tranh đồng Cội Nguồn Quê Hương', href: '/guides/y-nghia-tranh-coi-nguon' },
  },
  {
    id: 'bo-me',
    label: 'Quà mừng thọ',
    meta: 'Cội Nguồn · Ngọc Đường',
    ids: ['coi-nguon-que-huong', 'ngoc-duong-phu-quy'],
    guide: { title: 'Đi làm xa nhà, gửi gì về quê cho ông bà, bố mẹ?', href: '/guides/qua-que-huong-cho-bo-me' },
  },
  {
    id: 'khai-truong',
    label: 'Quà khai trương',
    meta: 'Mã Đáo · Thuận Buồm',
    ids: ['ma-dao-thanh-cong', 'thuan-buom-xuoi-gio', 'coi-nguon-que-huong'],
  },
]

/** The chip row on /products: "Tất cả" first, then the occasions. */
export const OCCASIONS: Occasion[] = [ALL_OCCASION, ...DIPS]

export function inOccasion(productId: string, occasion: Occasion): boolean {
  return occasion.ids === null || occasion.ids.includes(productId)
}

/** Index in OCCASIONS for a `?dip=` value. Missing or unknown values give 0 ("Tất cả"). */
export function occasionIndex(dip: string | null | undefined): number {
  const i = OCCASIONS.findIndex((o) => o.id === dip)
  return i < 0 ? 0 : i
}

/** "Cội Nguồn · Chim Công" -> "Cội Nguồn, Chim Công". */
export function metaList(o: Occasion): string {
  return o.meta.replace(/ · /g, ', ')
}
