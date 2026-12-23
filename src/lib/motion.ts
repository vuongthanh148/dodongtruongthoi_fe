/** 'auto' (instant) when the visitor asks for less motion, else 'smooth'. For scrollTo / scrollIntoView. */
export function scrollBehavior(): ScrollBehavior {
  if (typeof window === 'undefined') return 'auto'
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}
