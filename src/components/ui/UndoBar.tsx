'use client'

import { useEffect, useRef, useState } from 'react'
import { FEEDBACK_COPY } from '@/lib/content-data'

const SHOW_MS = 6000

export interface UndoState {
  /** Changes for every new message, so the bar and its timer start fresh. */
  id: number
  message: string
  onUndo: () => void
}

function Bar({ undo, onClose }: { undo: UndoState; onClose: () => void }) {
  const [paused, setPaused] = useState(false)
  const remaining = useRef(SHOW_MS)

  // Count down only while the pointer and keyboard focus are away from the bar.
  useEffect(() => {
    if (paused) return
    const startedAt = Date.now()
    const timer = window.setTimeout(onClose, remaining.current)
    return () => {
      window.clearTimeout(timer)
      remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt))
    }
  }, [paused, onClose])

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="undo-in pointer-events-auto flex w-full max-w-[28rem] items-center justify-between gap-3 rounded-[8px] border border-[var(--border)] bg-[var(--bg-card)] py-1 pl-4 pr-1 text-[16px] text-[var(--text-primary)] shadow-[0_8px_24px_-8px_rgba(0,0,0,0.35)]"
    >
      <span className="min-w-0 py-2 leading-6">{undo.message}</span>
      <button
        type="button"
        onClick={() => {
          undo.onUndo()
          onClose()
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
