'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { sendGAEvent } from '@next/third-parties/google'

// The initial page_view comes from gtag('config'). Client-side route changes do not reload the page and GA4's
// automatic history-change detection did not fire on production, so send page_view explicitly on each navigation.
export default function GAPageview() {
  const pathname = usePathname()
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    // Wait a tick so document.title reflects the new route.
    const t = setTimeout(() => {
      sendGAEvent('event', 'page_view', {
        page_location: window.location.href,
        page_path: window.location.pathname + window.location.search,
        page_title: document.title,
      })
    }, 150)
    return () => clearTimeout(t)
  }, [pathname])

  return null
}
