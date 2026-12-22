// One list of occasions ("dịp"). The home page (tiles on lg, links below lg, the "Tranh theo dịp" quick-pick tile),
// the chip row on /products and (later) "Tranh cùng dịp" on a product page all read it. Pure data (no imports) so
// it can be unit-tested with `node --test`. Source: OCC in the approved design (home-dense.jsx).
// `ids: null` means every product. The product ids per occasion are an editorial choice, not CMS data.

export interface Occasion {
  /** Used in the URL: /products?occasion=<id>. */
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
export const GIFT_OCCASIONS: Occasion[] = [
  {
    id: 'housewarming',
    label: 'Quà tân gia',
    meta: 'Cội Nguồn · Chim Công',
    ids: ['coi-nguon-que-huong', 'chim-cong'],
    guide: { title: 'Tân gia tặng gì cho sang mà bền?', href: '/guides/housewarming-gifts' },
  },
  {
    id: 'altar-room',
    label: 'Tranh phòng thờ',
    meta: 'Vinh Quy · Cội Nguồn',
    ids: ['vinh-quy-bai-to', 'coi-nguon-que-huong'],
    guide: { title: 'Ý nghĩa tranh đồng Cội Nguồn Quê Hương', href: '/guides/meaning-of-coi-nguon' },
  },
  {
    id: 'longevity',
    label: 'Quà mừng thọ',
    meta: 'Cội Nguồn · Ngọc Đường',
    ids: ['coi-nguon-que-huong', 'ngoc-duong-phu-quy'],
    guide: { title: 'Đi làm xa nhà, gửi gì về quê cho ông bà, bố mẹ?', href: '/guides/gifts-for-parents' },
  },
  {
    id: 'grand-opening',
    label: 'Quà khai trương',
    meta: 'Mã Đáo · Thuận Buồm',
    ids: ['ma-dao-thanh-cong', 'thuan-buom-xuoi-gio', 'coi-nguon-que-huong'],
  },
]

/** The chip row on /products: "Tất cả" first, then the occasions. */
export const OCCASIONS: Occasion[] = [ALL_OCCASION, ...GIFT_OCCASIONS]

export function inOccasion(productId: string, occasion: Occasion): boolean {
  return occasion.ids === null || occasion.ids.includes(productId)
}

/** Index in OCCASIONS for a `?occasion=` value. Missing or unknown values give 0 ("Tất cả"). */
export function occasionIndex(id: string | null | undefined): number {
  const i = OCCASIONS.findIndex((o) => o.id === id)
  return i < 0 ? 0 : i
}

/** "Cội Nguồn · Chim Công" -> "Cội Nguồn, Chim Công". */
export function metaList(o: Occasion): string {
  return o.meta.replace(/ · /g, ', ')
}
