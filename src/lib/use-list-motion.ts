'use client'

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { motionOk } from '@/lib/motion'
import { focusTargetIndex } from '@/lib/motion-logic'

// Remove and undo in a list (cart lines, saved cards): the removed item shrinks where it was while the
// neighbours close the gap at the same moment (FLIP); undo is the reverse. The state has already changed when
// this runs: motion only decorates it. Without a capture (other tab, quantity change) nothing moves.
//
//   const { scope, capture } = useListMotion(signature)
//   scope        ref of a wrapper that stays mounted in the filled and the empty state
//   [data-flip="key"]   every element that should follow the layout; add [data-flip-item] on the items
//                       (lines, cards, the empty panel)
//   [data-remove]       the remove button of an item (focus goes there afterwards)
//   capture()    call right BEFORE the remove / undo write. It returns a function that drops the capture
//                (call it when the write failed).

const GHOST_Z = 30
const MOVE_MS = 340
const ENTER_MS = 300
const LEAVE_MS = 180
const FALLBACK_EASING = 'cubic-bezier(0.2, 0.8, 0.2, 1)'
// A capture older than this is not from the click that made the change.
const CAPTURE_TTL_MS = 1500

interface Snap {
  rect: DOMRect
  item: boolean
  clone: HTMLElement | null
}

interface Capture {
  at: number
  snaps: Map<string, Snap>
  /** Every key present at capture time, also far-away ones (those have no snap). */
  keys: Set<string>
  /** Key of the item that held keyboard focus, if any. */
  focusKey: string | null
  /** Items that had a visible remove button, in order. */
  removable: string[]
}

function isVisible(el: Element): boolean {
  return el.getClientRects().length > 0
}

/** The remove button of an item that is on screen (the cart renders each line's links twice: phone and desktop). */
function visibleRemove(item: Element): HTMLElement | null {
  return Array.from(item.querySelectorAll<HTMLElement>('[data-remove]')).find(isVisible) ?? null
}

function nearWindow(rect: DOMRect): boolean {
  const h = window.innerHeight
  return rect.bottom > -h && rect.top < 2 * h
}

function springEasing(): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--spring').trim()
  return value || FALLBACK_EASING
}

/** Animates with the spring; if the browser has no linear(), falls back to a plain curve. */
function play(el: Element, frames: Keyframe[], duration: number, easing: string, extra: KeyframeAnimationOptions = {}): Animation | null {
  try {
    return el.animate(frames, { duration, easing, ...extra })
  } catch {
    try {
      return el.animate(frames, { duration, easing: FALLBACK_EASING, ...extra })
    } catch {
      return null
    }
  }
}

export function useListMotion(signature: string) {
  const scope = useRef<HTMLDivElement>(null)
  const captured = useRef<Capture | null>(null)
  const running = useRef<Animation[]>([])
  const ghosts = useRef(new Set<HTMLElement>())

  const cancelRunning = useCallback(() => {
    running.current.forEach((anim) => anim.cancel())
    running.current = []
  }, [])

  const capture = useCallback((): (() => void) => {
    const root = scope.current
    if (!root) return () => {}
    const moving = motionOk() // without motion only the keyboard focus is looked after
    // Running motion would give shifted rectangles: settle first.
    cancelRunning()
    const snaps = new Map<string, Snap>()
    const keys = new Set<string>()
    let focusKey: string | null = null
    const active = document.activeElement
    root.querySelectorAll<HTMLElement>('[data-flip]').forEach((el) => {
      const key = el.getAttribute('data-flip')
      if (!key) return
      keys.add(key)
      const rect = el.getBoundingClientRect()
      if (!nearWindow(rect)) return
      const item = el.hasAttribute('data-flip-item')
      snaps.set(key, { rect, item, clone: item && moving ? (el.cloneNode(true) as HTMLElement) : null })
      if (item && active && el.contains(active)) focusKey = key
    })
    const removable: string[] = []
    root.querySelectorAll<HTMLElement>('[data-flip-item]').forEach((el) => {
      if (visibleRemove(el)) removable.push(el.getAttribute('data-flip') ?? '')
    })
    const mine: Capture = { at: Date.now(), snaps, keys, focusKey, removable }
    captured.current = mine
    return () => {
      if (captured.current === mine) captured.current = null
    }
  }, [cancelRunning])

  useLayoutEffect(() => {
    const cap = captured.current
    captured.current = null
    const root = scope.current
    if (!cap || !root || Date.now() - cap.at > CAPTURE_TTL_MS) return
    try {
      cancelRunning()
      const now = new Map<string, HTMLElement>()
      root.querySelectorAll<HTMLElement>('[data-flip]').forEach((el) => {
        const key = el.getAttribute('data-flip')
        if (key) now.set(key, el)
      })

      // Keyboard focus first (works with reduced motion too).
      if (cap.focusKey && !now.has(cap.focusKey)) {
        const buttons = Array.from(root.querySelectorAll('[data-flip-item]'))
          .map(visibleRemove)
          .filter((el): el is HTMLElement => el !== null)
        const index = focusTargetIndex(Math.max(cap.removable.indexOf(cap.focusKey), 0), buttons.length)
        const target = index >= 0 ? buttons[index] : root.querySelector<HTMLElement>('[data-flip-item] a, [data-flip-item] button')
        target?.focus({ preventScroll: true })
      }
      const restored = Array.from(now).filter(([key, el]) => !cap.keys.has(key) && el.hasAttribute('data-flip-item'))
      if (restored.length > 0 && !root.contains(document.activeElement)) {
        visibleRemove(restored[0][1])?.focus({ preventScroll: true })
      }

      if (!motionOk()) return
      const easing = springEasing()
      // Inside the page element, so the copy keeps the page's theme and scoped styles.
      const host = root.closest('.dd-page') ?? document.body

      // Measure everything first, then start: starting one animation must not disturb another measurement.
      const moves: { el: HTMLElement; dx: number; dy: number }[] = []
      for (const [key, el] of now) {
        const before = cap.snaps.get(key)
        if (!before) continue
        const rect = el.getBoundingClientRect()
        const dx = before.rect.left - rect.left
        const dy = before.rect.top - rect.top
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue
        if (!nearWindow(before.rect) && !nearWindow(rect)) continue
        // A sticky element (the summary on desktop) is positioned by the browser: never move it.
        if (getComputedStyle(el).position === 'sticky') continue
        moves.push({ el, dx, dy })
      }
      const entering = restored.filter(([, el]) => nearWindow(el.getBoundingClientRect())).map(([, el]) => el)
      const leaving = Array.from(cap.snaps).filter(([key, snap]) => snap.item && snap.clone && !now.has(key))

      const started: Animation[] = []
      for (const { el, dx, dy } of moves) {
        const anim = play(el, [{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], MOVE_MS, easing)
        if (anim) started.push(anim)
      }
      for (const el of entering) {
        const grow = play(el, [{ scale: 0.94 }, { scale: 1 }], ENTER_MS, easing)
        const fade = play(el, [{ opacity: 0 }, { opacity: 1 }], ENTER_MS * 0.4, 'linear')
        if (grow) started.push(grow)
        if (fade) started.push(fade)
      }
      running.current = started

      for (const [, snap] of leaving) {
        const ghost = snap.clone as HTMLElement
        ghost.removeAttribute('id')
        ghost.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'))
        ghost.removeAttribute('data-flip')
        ghost.querySelectorAll('[data-flip]').forEach((node) => node.removeAttribute('data-flip'))
        ghost.setAttribute('aria-hidden', 'true')
        ghost.setAttribute('inert', '')
        Object.assign(ghost.style, {
          position: 'fixed',
          left: `${snap.rect.left}px`,
          top: `${snap.rect.top}px`,
          width: `${snap.rect.width}px`,
          height: `${snap.rect.height}px`,
          margin: '0',
          pointerEvents: 'none',
          zIndex: String(GHOST_Z),
        })
        host.appendChild(ghost)
        ghosts.current.add(ghost)
        const drop = () => {
          ghost.remove()
          ghosts.current.delete(ghost)
        }
        const anim = play(ghost, [{ scale: 1, opacity: 1 }, { scale: 0.92, opacity: 0 }], LEAVE_MS, FALLBACK_EASING, { fill: 'forwards' })
        if (anim) {
          anim.addEventListener('finish', drop)
          anim.addEventListener('cancel', drop)
        } else drop()
        window.setTimeout(drop, LEAVE_MS + 300)
      }
    } catch {
      // Motion is decoration: a failure here must never get in the way of the list.
    }
  }, [signature, cancelRunning])

  // Leaving the page: no ghost stays behind.
  useEffect(() => {
    const set = ghosts.current
    return () => {
      set.forEach((ghost) => ghost.remove())
      set.clear()
    }
  }, [])

  return { scope, capture }
}
