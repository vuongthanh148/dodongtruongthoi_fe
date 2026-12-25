// Small pure helpers for the motion code (no DOM, no dependencies) so they can be unit tested.

export interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

export function boxArea(box: Box): number {
  return Math.max(0, box.right - box.left) * Math.max(0, box.bottom - box.top)
}

export function intersect(a: Box, b: Box): Box {
  return {
    left: Math.max(a.left, b.left),
    top: Math.max(a.top, b.top),
    right: Math.min(a.right, b.right),
    bottom: Math.min(a.bottom, b.bottom),
  }
}

export interface VisiblePick {
  index: number
  /** The part of the picture that shows inside every clip box. */
  visible: Box
  /** Visible area / full area, 0..1. */
  share: number
}

/** The picture with the largest visible area inside all the clip boxes (gallery track, window). null = none shows. */
export function pickLargestVisible(boxes: Box[], clips: Box[]): VisiblePick | null {
  let best: VisiblePick | null = null
  let bestArea = 0
  boxes.forEach((box, index) => {
    const visible = clips.reduce(intersect, box)
    const area = boxArea(visible)
    const full = boxArea(box)
    if (area > bestArea && full > 0) {
      bestArea = area
      best = { index, visible, share: area / full }
    }
  })
  return best
}

/** 1 = new value comes from below (moves up), -1 = from above. A given direction wins; numbers work it out. */
export function rollDirection(prev: string | number, next: string | number, dir?: 1 | -1): 1 | -1 {
  if (dir) return dir
  if (typeof prev === 'number' && typeof next === 'number') return next >= prev ? 1 : -1
  return 1
}

/**
 * Where focus goes after item `removedIndex` left a list that now has `remaining` items:
 * the item now at the same place, else the previous one, else -1 (nothing left).
 */
export function focusTargetIndex(removedIndex: number, remaining: number): number {
  if (remaining <= 0) return -1
  return Math.min(Math.max(removedIndex, 0), remaining - 1)
}
