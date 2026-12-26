'use client'

import { useEffect, useState } from 'react'
import { ORDER_LOOKUP_COPY } from '@/lib/content-data'
import { ContactActions } from './ContactActions'

function mmss(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

// Lock screen. lockedUntil is the server's 429 locked_until; the countdown only displays it.
export function LookupLockedPanel({ lockedUntil, onExpired }: { lockedUntil: number | null; onExpired: () => void }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (lockedUntil === null) return
    const t = setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= lockedUntil) {
        clearInterval(t)
        onExpired()
      }
    }, 1000)
    return () => clearInterval(t)
  }, [lockedUntil, onExpired])

  const remainingS = lockedUntil === null ? 0 : Math.max(0, Math.ceil((lockedUntil - now) / 1000))
  const counting = lockedUntil !== null && remainingS > 0
  const text = ORDER_LOOKUP_COPY.lockBody(mmss(remainingS))

  return (
    <section className="dd-card flex flex-col gap-4 border-[var(--accent)] p-4 md:p-6">
      <h2 className="m-0 font-body text-[16px] md:text-[18px] font-semibold leading-[26px]">{ORDER_LOOKUP_COPY.lockTitle}</h2>
      <p className="m-0 text-body leading-[1.6] text-[var(--text-secondary)]">
        {counting ? (
          <>
            {text.before}
            <b>{text.time}</b>
            {text.after}
          </>
        ) : (
          ORDER_LOOKUP_COPY.lockUnknownTime
        )}
      </p>
      <ContactActions />
    </section>
  )
}
