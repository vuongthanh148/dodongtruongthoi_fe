// Attribute rows and the "Đổi tùy chọn" link for a cart line. Pure so `node --test` can run it.
import { OPTION_KEY, frameSpec, optionRank, valueLabel } from './pdp-options.ts'
import { attrLabel } from './variant-labels.ts'
import { ROOM_SIZES, parseSizeParam } from './room-fit.ts'

export interface SpecRow {
  label: string
  value: string
}

const ROW_LABEL: Record<string, string> = {
  [OPTION_KEY.frame]: 'Khung',
  [OPTION_KEY.copper]: 'Loại đồng',
  [OPTION_KEY.grade]: 'Loại hàng',
  bg_tone: 'Nền',
  frame: 'Khung',
}

const cap = (v: string) => (v ? v.charAt(0).toLocaleUpperCase('vi') + v.slice(1) : v)

function sizeValue(label: string): string {
  const t = label.trim()
  return /^\d+\s*[x×]\s*\d+$/i.test(t) ? `${t.replace(/\s*x\s*/i, '×')} cm` : t
}

/** Rows in the order Kích thước, Khung, Loại đồng, Loại hàng, then any other stored option. */
export function specRows(sizeLabel: string | undefined, attrs: Record<string, string> | undefined): SpecRow[] {
  const rows: SpecRow[] = []
  if (sizeLabel) rows.push({ label: 'Kích thước', value: sizeValue(sizeLabel) })
  const entries = Object.entries(attrs ?? {})
    .filter(([, v]) => v)
    .map(([k, v], i) => ({ k, v, i }))
    .sort((x, y) => optionRank(x.k) - optionRank(y.k) || x.i - y.i)
  for (const { k, v } of entries) {
    const value =
      k === OPTION_KEY.frame ? frameSpec(v) : (valueLabel(k, v) ?? (k === 'bg_tone' || k === 'frame' ? attrLabel(k, v) : cap(v)))
    rows.push({ label: ROW_LABEL[k] ?? 'Tùy chọn', value })
  }
  return rows
}

/** Product page with this line's size and options preselected (?size, ?sizeId, one param per option). */
export function changeOptionsHref(
  productId: string,
  sizeId: string | undefined,
  sizeCode: string | null | undefined,
  attrs: Record<string, string> | undefined
): string {
  const q = new URLSearchParams()
  const idx = parseSizeParam(sizeCode ?? null)
  if (idx !== null) q.set('size', ROOM_SIZES[idx].param)
  if (sizeId) q.set('sizeId', sizeId)
  for (const [k, v] of Object.entries(attrs ?? {})) if (v) q.set(k, v)
  const s = q.toString()
  return `/products/${encodeURIComponent(productId)}${s ? `?${s}` : ''}`
}
