// Customer-facing labels for variant attribute values. Pure (no imports) so `node --test` can run it.
// Old-schema products store codes ("gold", "bronze") in bg_tone / frame. The labels below are the ones
// already approved in the CMS settings (bg_tone_label.*, frame_label.*). A code with no label is shown as
// stored: add its label in the CMS settings rather than inventing one here.

const BG_TONE: Record<string, string> = {
  gold: 'Nền Vàng',
  red: 'Nền Đỏ',
  bronze: 'Nền Nâu Đồng',
  dark: 'Nền Đen Cổ',
}
const FRAME: Record<string, string> = {
  bronze: 'Khung Nâu Đồng',
  gold: 'Khung Vàng Antique',
  dark: 'Khung Đen Mun',
  carved: 'Khung Chạm Khắc',
}

export interface LabelSource {
  bgTones?: Record<string, string>
  frames?: Record<string, string>
}

/** Label for one attribute value. Only bg_tone and frame hold codes; other values are already words. */
export function attrLabel(key: string, value: string, overrides?: LabelSource): string {
  if (key === 'bg_tone') return overrides?.bgTones?.[value] ?? BG_TONE[value] ?? capFirst(value)
  if (key === 'frame') return overrides?.frames?.[value] ?? FRAME[value] ?? capFirst(value)
  return capFirst(value)
}

// Option values are stored lowercase ("gỗ sồi"); shown with a capital first letter, like the size labels.
function capFirst(v: string): string {
  return v ? v.charAt(0).toLocaleUpperCase('vi') + v.slice(1) : v
}

/** Labels for a whole selectedAttrs map, in stored order. */
export function attrLabels(attrs: Record<string, string> | null | undefined, overrides?: LabelSource): string[] {
  return Object.entries(attrs ?? {}).map(([k, v]) => attrLabel(k, v, overrides))
}
