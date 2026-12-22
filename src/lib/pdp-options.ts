// Option groups on the product page. The CMS keys below come from the API (variant option keys); this is the one
// place that maps them to what the page shows. A key or value not listed here shows the CMS label, with no hint.

export const OPTION_KEY = {
  frame: 'khung',
  copper: 'chat_lieu',
  grade: 'hang',
} as const

export const SWATCH_KEY = 'bg_tone'

type Kind = 'frame' | 'copper' | 'grade'

const KIND_BY_KEY: Record<string, Kind> = {
  [OPTION_KEY.frame]: 'frame',
  [OPTION_KEY.copper]: 'copper',
  [OPTION_KEY.grade]: 'grade',
}

const GROUP_LABEL: Record<Kind, string> = {
  frame: 'Khung gỗ',
  copper: 'Loại đồng',
  grade: 'Loại hàng',
}

export const SIZE_GROUP_LABEL = 'Kích thước (cm)'

/** Order on the page: frame, copper, grade, then any other option as the CMS lists them. */
export function optionRank(key: string): number {
  const kind = KIND_BY_KEY[key]
  return kind === 'frame' ? 0 : kind === 'copper' ? 1 : kind === 'grade' ? 2 : 3
}

export function groupLabel(key: string, cmsLabel: string): string {
  const kind = KIND_BY_KEY[key]
  return kind ? GROUP_LABEL[kind] : cmsLabel
}

const has = (value: string, part: string) => value.toLocaleLowerCase('vi').includes(part)

/** Shown value for a known option, or null to fall back to the CMS label. */
export function valueLabel(key: string, value: string): string | null {
  if (KIND_BY_KEY[key] === 'grade') {
    if (has(value, 'thường')) return 'Hàng thường'
    if (has(value, 'chạm')) return 'Chạm kĩ hơn'
  }
  return null
}

/** One-line hint under a group, for the chosen value. */
export function optionHint(key: string, value: string | undefined): string | null {
  if (!value) return null
  const kind = KIND_BY_KEY[key]
  if (kind === 'frame') return has(value, 'sồi') ? 'Vân gỗ rõ, màu sáng.' : 'Gỗ nặng, màu trầm.'
  if (kind === 'copper') {
    if (has(value, 'vàng')) return 'Vàng sáng, ấm. Hợp phòng nhiều ánh sáng.'
    if (has(value, 'đỏ')) return 'Nâu đỏ, trầm. Hợp phòng dùng gỗ tối màu.'
    return null
  }
  if (kind === 'grade') {
    if (has(value, 'thường')) return 'Chạm tay, nét rõ, đẹp khi nhìn từ xa.'
    if (has(value, 'chạm')) return 'Nét sâu và mịn hơn, đẹp khi ngắm gần.'
  }
  return null
}

/** Frame value as a spec row: 'gỗ sồi' -> 'Gỗ sồi', 'hương đá' -> 'Gỗ hương đá', 'lim' -> 'Gỗ lim'. */
export function frameSpec(value: string): string {
  const v = value.trim()
  const text = has(v, 'gỗ') ? v : `gỗ ${v}`
  return text.charAt(0).toLocaleUpperCase('vi') + text.slice(1)
}
