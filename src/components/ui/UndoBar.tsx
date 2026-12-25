'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { FEEDBACK_COPY } from '@/lib/content-data'
import { motionOk } from '@/lib/motion'

const SHOW_MS = 6000
// Length of the leaving motion (.undo-out in globals.css), plus a little slack.
const EXIT_MS = 170

export interface UndoState {
  /** Changes for every new message, so the bar and its timer start fresh. */
  id: number
  message: string
  onUndo: () => void
}

function Bar({ undo, onClose }: { undo: UndoState; onClose: () => void }) {
  const [paused, setPaused] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const remaining = useRef(SHOW_MS)

  // Starts the leaving motion; the bar is removed when it is over. Reduced motion closes at once.
  const close = useCallback(() => {
    if (leaving) return
    if (!motionOk()) onClose()
    else setLeaving(true)
  }, [leaving, onClose])

  // Count down only while the pointer and keyboard focus are away from the bar.
  useEffect(() => {
    if (paused || leaving) return
    const startedAt = Date.now()
    const timer = window.setTimeout(close, remaining.current)
    return () => {
      window.clearTimeout(timer)
      remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt))
    }
  }, [paused, leaving, close])

  // A new message replaces this bar (key), which clears this timer, so the old bar can never close the new one.
  useEffect(() => {
    if (!leaving) return
    const timer = window.setTimeout(onClose, EXIT_MS)
    return () => window.clearTimeout(timer)
  }, [leaving, onClose])

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`${leaving ? 'undo-out pointer-events-none' : 'undo-in pointer-events-auto'} flex w-full max-w-[28rem] items-center justify-between gap-3 rounded-[8px] border border-[var(--border)] bg-[var(--bg-card)] py-1 pl-4 pr-1 text-[16px] text-[var(--text-primary)] shadow-[0_8px_24px_-8px_rgba(0,0,0,0.35)]`}
    >
      <span className="min-w-0 py-2 leading-6">{undo.message}</span>
      <button
        type="button"
        onClick={() => {
          // Undo runs at once; only the bar's removal waits. A second click while it leaves does nothing.
          if (leaving) return
          undo.onUndo()
          close()
        }}
        className="dd-btn press min-h-11 shrink-0"
      >
        {FEEDBACK_COPY.undo}
      </button>
    </div>
  )
}

/**
 * Small bar at the bottom centre: what just happened and a "Hoàn tác" button. Closes after 6 s; the timer
 * waits while the pointer or keyboard focus is on the bar. It sits above the phone/tablet bottom bar (69px)
 * and, centred, clear of the floating contact buttons on desktop (those are at the right edge). z-70: above
 * the contact buttons (60), below dialogs (120 and up).
 */
export function UndoBar({ undo, onClose }: { undo: UndoState | null; onClose: () => void }) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(69px+12px+env(safe-area-inset-bottom,0px))] z-[70] flex justify-center px-4 lg:bottom-6"
    >
      {undo && <Bar key={undo.id} undo={undo} onClose={onClose} />}
    </div>
  )
}
