import { motionOk } from '@/lib/motion'
import { pickLargestVisible, type Box } from '@/lib/motion-logic'

// Decoration only: a small copy of the painting photo flies to the cart icon after an add that already
// succeeded. The badge count does not wait for it. Nothing here may ever break adding to the cart.

const TOTAL_MS = 700
const LIFT_MS = 180
const HOLD_MS = 240
const END_WIDTH = 18
const RATIO = 2 / 3

let active: { remove: () => void } | null = null

function toBox(rect: DOMRect): Box {
  return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom }
}

function windowBox(): Box {
  return { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight }
}

/** The cart link that is on screen (the header has one for desktop and one for phone, one is display:none). */
function visibleCartTarget(): HTMLElement | null {
  const win = windowBox()
  for (const el of document.querySelectorAll<HTMLElement>('[data-cart-target]')) {
    const rect = el.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0 && rect.right > win.left && rect.left < win.right && rect.bottom > win.top && rect.top < win.bottom) return el
  }
  return null
}

function caught(target: HTMLElement) {
  const icon = target.querySelector('svg') ?? target
  icon.animate([{ scale: 1 }, { scale: 1.18 }, { scale: 0.96 }, { scale: 1 }], { duration: 300, easing: 'ease-out' })
}

/** Call only after the cart write returned true. `button` is the add button that was pressed. */
export function flyToCart(button: HTMLElement | null): void {
  active?.remove()
  active = null
  let clone: HTMLElement | null = null
  let removed = false
  const remove = () => {
    if (removed) return
    removed = true
    clone?.remove()
    window.removeEventListener('pagehide', remove)
    if (active?.remove === remove) active = null
  }
  try {
    if (!motionOk() || typeof Element === 'undefined' || typeof Element.prototype.animate !== 'function') return
    const target = visibleCartTarget()
    if (!target) return
    const track = document.querySelector<HTMLElement>('[data-gallery-track]')
    const images = track ? Array.from(track.querySelectorAll('img')).filter((img) => img.complete && img.naturalWidth > 0 && img.currentSrc) : []
    if (images.length === 0) return

    // Start from the photo that shows most; if less than a quarter of it shows, start from the button.
    // What lies under the sticky header does not count as showing.
    const page = { ...windowBox(), top: Math.max(0, target.closest('header')?.getBoundingClientRect().bottom ?? 0) }
    const pick = pickLargestVisible(images.map((img) => toBox(img.getBoundingClientRect())), [toBox(track!.getBoundingClientRect()), page])
    let src = images[0].currentSrc
    let width = 88
    let startX: number
    let startY: number
    if (pick && pick.share >= 0.25) {
      src = images[pick.index].currentSrc
      width = Math.min(180, Math.max(88, (pick.visible.right - pick.visible.left) * 0.4))
      startX = (pick.visible.left + pick.visible.right) / 2
      startY = (pick.visible.top + pick.visible.bottom) / 2
    } else {
      const from = button?.getBoundingClientRect()
      if (!from) return
      startX = from.left + from.width / 2
      startY = from.top + from.height / 2
    }
    const height = width * RATIO
    const end = target.getBoundingClientRect()
    const endX = end.left + end.width / 2
    const endY = end.top + end.height / 2

    const outer = document.createElement('div')
    outer.setAttribute('aria-hidden', 'true')
    Object.assign(outer.style, { position: 'fixed', left: '0', top: '0', width: `${width}px`, height: `${height}px`, pointerEvents: 'none', zIndex: '65' })
    const inner = document.createElement('div')
    Object.assign(inner.style, { width: '100%', height: '100%' })
    const img = new Image()
    img.alt = ''
    img.src = src
    img.draggable = false
    Object.assign(img.style, { display: 'block', width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px', border: 'none', boxShadow: '0 6px 18px -6px rgba(0,0,0,0.35)' })
    inner.appendChild(img)
    outer.appendChild(inner)
    clone = outer
    document.body.appendChild(outer)
    active = { remove }
    window.addEventListener('pagehide', remove)

    const lift = LIFT_MS / TOTAL_MS
    const hold = HOLD_MS / TOTAL_MS
    const opts = { duration: TOTAL_MS, fill: 'both' as const }
    const x0 = `${startX - width / 2}px 0`
    const x1 = `${endX - width / 2}px 0`
    const y0 = `0 ${startY - height / 2}px`
    const y1 = `0 ${endY - height / 2}px`
    const endScale = END_WIDTH / width

    const fade = outer.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: 0.85 }, { opacity: 0, offset: 1 }], opts)
    // Sideways first, up at the end: the photo crosses the page, not the search box.
    const sideways = outer.animate([{ translate: x0, offset: 0 }, { translate: x0, offset: hold, easing: 'cubic-bezier(0.3, 0.3, 0.3, 1)' }, { translate: x1, offset: 1 }], opts)
    const vertical = inner.animate([{ translate: y0, offset: 0 }, { translate: y0, offset: hold, easing: 'cubic-bezier(0.6, 0, 0.5, 1)' }, { translate: y1, offset: 1 }], opts)
    const size = inner.animate(
      [
        { scale: 0.8, offset: 0, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
        { scale: 1, offset: lift },
        { scale: 1, offset: hold, easing: 'cubic-bezier(0.45, 0, 0.35, 1)' },
        { scale: endScale, offset: 1 },
      ],
      opts
    )
    const finished = () => {
      const done = !removed
      remove()
      if (done) {
        try {
          caught(target)
        } catch {
          // decoration only
        }
      }
    }
    fade.addEventListener('finish', finished)
    for (const anim of [fade, sideways, vertical, size]) anim.addEventListener('cancel', remove)
  } catch {
    remove()
  }
}
