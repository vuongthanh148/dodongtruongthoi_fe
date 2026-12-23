// Maths of the /preview stage. Pure (no '@/' imports) so `node --test` can run it.

/** The long side of the camera frame sees this many metres of wall for every metre of distance. */
export const VIEW = 1.33
export const NEAR = 1
export const FAR = 6
export const DIST_STEP = 0.1
export const MIN_PINCH = 20

export function clamp(v: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, v))
}

/** Scale that fits (contain) or fills (cover) a source of sw×sh into a stage of W×H. 0 while unmeasured. */
export function frameScale(W: number, H: number, sw: number, sh: number, cover: boolean): number {
  if (!W || !H || !sw || !sh) return 0
  return cover ? Math.max(W / sw, H / sh) : Math.min(W / sw, H / sh)
}

/** Stage pixels per cm of wall: srcLong px of the source cover VIEW*dist metres. */
export function pixelsPerCm(srcLong: number, scale: number, dist: number): number {
  return scale > 0 ? (srcLong * scale) / (VIEW * dist * 100) : 0
}

/**
 * Where the painting's centre sits: an offset from the frame's centre, in long sides of the camera frame. Unlike a
 * fraction of the stage it means the same spot on the wall after the phone is turned. Kept inside the visible part
 * (`visible` stage px along that axis, `longPx` = long side in stage px).
 */
export function keepInside(offset: number, visible: number, longPx: number): number {
  if (!(longPx > 0)) return offset
  const half = visible / longPx / 2
  return clamp(offset, -half, half)
}

/** Pinch: fingers moving apart brings the wall closer (smaller distance). */
export function pinchDist(startDist: number, startSpan: number, span: number): number {
  return clamp((startDist * startSpan) / Math.max(MIN_PINCH, span), NEAR, FAR)
}

export function span(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}
