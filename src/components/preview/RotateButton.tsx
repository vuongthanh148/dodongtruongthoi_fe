'use client'

import { useEffect, useState } from 'react'

type LockableOrientation = ScreenOrientation & { lock?: (o: 'landscape') => Promise<void> }

/** Leaves the full screen opened by the button, which also releases the orientation lock. */
export function leaveLandscape() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
}

// Turns the page sideways. Android can do it for the customer (full screen + orientation lock); iPhone cannot, so there
// the button says to turn the phone.
export function RotateButton() {
  const [locked, setLocked] = useState(false)
  const [tip, setTip] = useState(false)

  useEffect(() => {
    const onChange = () => setLocked(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    onChange()
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  // Leaving the page by any way but the X (Mua tranh, the back button). The live view and the still are two stages, so
  // the full screen must survive the change from one to the other: check after the next stage has mounted.
  useEffect(
    () => () => {
      setTimeout(() => {
        if (window.location.pathname !== '/preview') leaveLandscape()
      }, 300)
    },
    []
  )

  useEffect(() => {
    if (!tip) return
    const t = setTimeout(() => setTip(false), 8000)
    return () => clearTimeout(t)
  }, [tip])

  const turn = async () => {
    if (locked) return leaveLandscape()
    try {
      const orientation = screen.orientation as LockableOrientation | undefined
      if (!orientation?.lock || !document.documentElement.requestFullscreen) throw new Error('unsupported')
      await document.documentElement.requestFullscreen()
      await orientation.lock('landscape')
    } catch {
      leaveLandscape()
      setTip(true)
    }
  }

  return (
    <>
      <div role="status" className="landscape:hidden">
        {tip && (
          <p className="absolute inset-x-4 top-12 m-0 rounded-[8px] bg-[rgba(20,10,5,.88)] px-4 py-3 text-center text-[16px] leading-6 text-[#fffdf7]">
            Xoay ngang điện thoại để nhìn rộng hơn. Nếu màn hình không xoay, hãy tắt khóa xoay màn hình.
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => void turn()}
        onPointerDown={(e) => e.stopPropagation()}
        className={`absolute bottom-5 right-3 max-[389px]:portrait:bottom-[88px] max-lg:landscape:bottom-[calc(12px+env(safe-area-inset-bottom))] inline-flex min-h-12 cursor-pointer items-center gap-1.5 rounded-full border border-[rgba(255,253,247,.6)] bg-[rgba(20,10,5,.72)] px-3 text-[16px] font-semibold text-[#fffdf7] ${locked ? '' : 'landscape:hidden'}`}
      >
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="11" width="18" height="10" rx="2" />
          <path d="M8 7a7 7 0 0 1 9-2M17 2v3h-3" />
        </svg>
        {locked ? 'Xoay dọc' : 'Xoay ngang'}
      </button>
    </>
  )
}
