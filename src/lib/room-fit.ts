// Wall width -> painting size. Pure logic (no '@/' imports) so `node --test` can run it.
// Sizes are real sizes in cm: w is the horizontal side, h the vertical one. 1 drawing unit = 1 cm.

export interface RoomSize {
  /** Size code in the CMS (product size `code`). */
  code: string
  /** Size as written in URLs: `?size=127x237`. */
  param: string
  /** Size as shown to customers. */
  label: string
  w: number
  h: number
  /** Wall width that suits this size. */
  wall: string
}

export const ROOM_SIZES: readonly RoomSize[] = [
  { code: '90-170', param: '90x170', label: '90×170', w: 170, h: 90, wall: '1,8–2,2 m' },
  { code: '127-237', param: '127x237', label: '127×237', w: 237, h: 127, wall: '2,6–3,2 m' },
  { code: '155-255', param: '155x255', label: '155×255', w: 255, h: 155, wall: 'từ 3,4 m' },
]

export const WALL_MIN = 1.8
export const WALL_MAX = 4.5
export const WALL_STEP = 0.1
export const WALL_DEFAULT = 3

/** Round to one decimal so slider float error (2.5999999) never flips a threshold. */
export function roundWall(m: number): number {
  return Math.round(m * 10) / 10
}

export function clampWall(m: number): number {
  return Math.min(WALL_MAX, Math.max(WALL_MIN, roundWall(m)))
}

/** Index of the size that suits a wall: under 2,6 m the smallest, under 3,4 m the middle one, else the largest. */
export function suggestedSize(m: number): number {
  const r = roundWall(m)
  return r < 2.6 ? 0 : r < 3.4 ? 1 : 2
}

/** A painting fits when its width is not wider than the wall. */
export function fits(sizeIndex: number, m: number): boolean {
  const size = ROOM_SIZES[sizeIndex]
  return size !== undefined && size.w <= roundWall(m) * 100
}

/** The customer's own size while it fits the wall, otherwise the suggested one. */
export function resolveSize(m: number, own: number | null): number {
  return own !== null && fits(own, m) ? own : suggestedSize(m)
}

/** "3 m", "2,6 m". */
export function metres(m: number): string {
  return `${roundWall(m).toFixed(1).replace('.', ',').replace(',0', '')} m`
}

/** '127x237' (also '127×237', '127-237') -> index in ROOM_SIZES, or null. Either order of the two sides is accepted. */
export function parseSizeParam(value: string | null | undefined): number | null {
  if (!value) return null
  const m = /^\s*(\d{2,3})\s*[x×-]\s*(\d{2,3})\s*$/i.exec(value)
  if (!m) return null
  const a = Number(m[1])
  const b = Number(m[2])
  const i = ROOM_SIZES.findIndex((s) => (s.w === Math.max(a, b) && s.h === Math.min(a, b)))
  return i >= 0 ? i : null
}

/** A photo whose ratio is within this share of the size's own ratio fills the size exactly. */
export const RATIO_TOLERANCE = 0.16

export interface PaintingBox {
  w: number
  h: number
  /** true: the photo is stretched a little to the exact size (<= 16% off); false: it keeps its own ratio. */
  filled: boolean
}

/** Box (cm) the painting photo occupies for a size. Never crops: a photo too different from the size keeps its own ratio, fitted inside. */
export function paintingBox(sizeIndex: number, photoRatio: number | null): PaintingBox {
  const size = ROOM_SIZES[sizeIndex] ?? ROOM_SIZES[0]
  const own = size.w / size.h
  if (photoRatio === null || !Number.isFinite(photoRatio) || photoRatio <= 0) return { w: size.w, h: size.h, filled: true }
  if (Math.abs(photoRatio / own - 1) <= RATIO_TOLERANCE) return { w: size.w, h: size.h, filled: true }
  const w = Math.min(size.w, size.h * photoRatio)
  return { w, h: w / photoRatio, filled: false }
}
