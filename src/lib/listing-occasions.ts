// One list of occasions ("dịp"). The home page ("Tranh theo dịp" cards and the quick-pick tile),
// the chip row on /products and (later) "Tranh cùng dịp" on a product page all read it. Pure data (no imports) so
// it can be unit-tested with `node --test`. Source: OCC in the approved design (home-dense.jsx).
// Which paintings fit an occasion is ticked in the CMS (product.occasions). `ids` and `meta` below are the starting
// choices: they set the order, and are used while the API sends no occasions. `ids: null` means every product.

export interface Occasion {
  /** Used in the URL: /products?occasion=<id>. */
  id: string
  label: string
  /** The paintings, shown under the label ("Cội Nguồn · Ngọc Đường"). */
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
    meta: 'Cội Nguồn · Ngọc Đường',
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

interface OccasionProduct {
  id: string
  title: string
  occasions?: string[]
}

export function inOccasion(product: Pick<OccasionProduct, 'id' | 'occasions'>, occasion: Occasion): boolean {
  if (occasion.ids === null) return true
  return product.occasions ? product.occasions.includes(occasion.id) : occasion.ids.includes(product.id)
}

/** "Tranh Đồng Cội Nguồn Quê Hương" -> "Cội Nguồn". */
const shortName = (title: string) => title.replace(/^\s*tranh\s+đồng\s+/i, '').trim().split(/\s+/).slice(0, 2).join(' ')

/** The paintings of an occasion: the starting choices first, in their order, then the rest in catalogue order. */
export function occasionPaintings<T extends OccasionProduct>(products: T[], o: Occasion): T[] {
  const rank = (id: string) => ((o.ids ?? []).indexOf(id) + 1 || 99)
  return products.filter((p) => inOccasion(p, o)).sort((a, b) => rank(a.id) - rank(b.id))
}

/**
 * The occasions to show, each with the names of its first two paintings. An occasion that no painting is ticked for is
 * left out. Without a product list (still loading) the starting choices are used.
 */
export function giftOccasions(products: OccasionProduct[]): Occasion[] {
  if (!products.some((p) => p.occasions)) return GIFT_OCCASIONS
  return GIFT_OCCASIONS.flatMap((o) => {
    const inIt = occasionPaintings(products, o)
    return inIt.length > 0 ? [{ ...o, meta: inIt.slice(0, 2).map((p) => shortName(p.title)).join(' · ') }] : []
  })
}

/** Index in OCCASIONS for a `?occasion=` value. Missing or unknown values give 0 ("Tất cả"). */
export function occasionIndex(id: string | null | undefined): number {
  const i = OCCASIONS.findIndex((o) => o.id === id)
  return i < 0 ? 0 : i
}

/** "Cội Nguồn · Ngọc Đường" -> "Cội Nguồn, Ngọc Đường". */
export function metaList(o: Occasion): string {
  return o.meta.replace(/ · /g, ', ')
}
