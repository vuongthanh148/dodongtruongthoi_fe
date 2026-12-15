// Occasion pill row on /products. Pure data (no imports) so it can be unit-tested with `node --test`.
// `ids: null` means every product. The product ids per occasion are an editorial choice, not CMS data:
// Tân gia, Khai trương and Mừng thọ follow the pairings already used on the site ("Chọn nhanh theo dịp"
// and the design); Treo phòng thờ and Treo phòng khách have no earlier source, so edit them here.

export interface Occasion {
  label: string
  ids: string[] | null
}

export const OCCASIONS: Occasion[] = [
  { label: 'Tất cả', ids: null },
  { label: 'Tân gia', ids: ['coi-nguon-que-huong', 'chim-cong'] },
  { label: 'Khai trương', ids: ['ma-dao-thanh-cong', 'thuan-buom-xuoi-gio'] },
  { label: 'Mừng thọ', ids: ['coi-nguon-que-huong', 'ngoc-duong-phu-quy'] },
  { label: 'Treo phòng thờ', ids: ['vinh-quy-bai-to', 'coi-nguon-que-huong'] },
  { label: 'Treo phòng khách', ids: ['coi-nguon-que-huong', 'ngoc-duong-phu-quy', 'chim-cong', 'ma-dao-thanh-cong', 'thuan-buom-xuoi-gio'] },
]

export function inOccasion(productId: string, occasion: Occasion): boolean {
  return occasion.ids === null || occasion.ids.includes(productId)
}
