'use client'

import { useEffect, useRef } from 'react'
import { FEEDBACK_COPY } from '@/lib/content-data'
import { scrollBehavior } from '@/lib/motion'

/**
 * "The browser would not save" alert. `failures` counts failed writes in a row (0 = none, hidden). Every new
 * failure scrolls the alert to the middle of the screen, so it is seen even when the button was in a fixed bar.
 */
export function StorageAlert({ failures, className = '' }: { failures: number; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (failures > 0) ref.current?.scrollIntoView({ block: 'center', behavior: scrollBehavior() })
  }, [failures])
  if (failures === 0) return null
  return (
    <p ref={ref} role="alert" className={`m-0 text-[16px] font-semibold text-[var(--accent)] ${className}`}>
      {FEEDBACK_COPY.storageBlocked}
    </p>
  )
}
