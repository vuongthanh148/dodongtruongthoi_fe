'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

// Next's <Link> keeps the current scroll position when the first element of the new
// page is still inside the viewport, so readers followed a link and landed mid-page.
// Reset to the top on every pathname change, except on back/forward (the browser
// restores the old position there) and when the URL carries a #hash anchor.
export default function ScrollToTop() {
  const pathname = usePathname()
  const previous = useRef<string | null>(null)
  const fromHistory = useRef(false)

  useEffect(() => {
    const onPop = () => {
      fromHistory.current = true
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useLayoutEffect(() => {
    const prev = previous.current
    previous.current = pathname
    if (prev === null || prev === pathname) return
    if (fromHistory.current) {
      fromHistory.current = false
      return
    }
    if (window.location.hash) return
    // Instant, even if a stylesheet sets scroll-behavior: smooth.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  return null
}
