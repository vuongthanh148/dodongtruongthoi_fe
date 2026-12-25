/** True when motion may run: in the browser and the visitor has not asked for less movement. */
export function motionOk(): boolean {
  if (typeof window === 'undefined') return false
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** 'auto' (instant) when the visitor asks for less motion, else 'smooth'. For scrollTo / scrollIntoView. */
export function scrollBehavior(): ScrollBehavior {
  return motionOk() ? 'smooth' : 'auto'
}
