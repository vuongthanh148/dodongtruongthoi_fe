'use client'

import { useState } from 'react'
import { motionOk } from '@/lib/motion'
import { rollDirection } from '@/lib/motion-logic'

interface RollState {
  /** False until the first value was seen while `ready`. */
  seen: boolean
  /** Latest value taken into account. */
  shown: string | number
  /** Text that is leaving; null = nothing leaving. */
  prev: string | number | null
  /** Counts changes, so each change restarts both layers. */
  n: number
  dir: 1 | -1
}

/**
 * A label or number that rolls when its value changes after mount: the old text leaves and the new one arrives
 * (dir 1: both move up, -1: both move down). Numbers work out the direction themselves when `dir` is not given.
 * The first value seen while `ready` does not animate. With reduced motion it swaps at once.
 */
export function Roll({
  value,
  dir,
  ready = true,
  className,
}: {
  value: string | number
  dir?: 1 | -1
  ready?: boolean
  className?: string
}) {
  const [state, setState] = useState<RollState>({ seen: false, shown: value, prev: null, n: 0, dir: 1 })
  // Adjust state while rendering (same idea as useChangeKey): no effect and no ref needed.
  if (ready && !state.seen) {
    setState({ seen: true, shown: value, prev: null, n: 0, dir: 1 })
  } else if (state.seen && state.shown !== value) {
    setState({
      seen: true,
      shown: value,
      // Decided at change time (never during SSR): with reduced motion no old layer is left behind.
      prev: motionOk() ? state.shown : null,
      n: state.n + 1,
      dir: rollDirection(state.shown, value, dir),
    })
  }
  const rolling = state.prev !== null && state.shown === value
  return (
    <span className={className ? `roll ${className}` : 'roll'} style={rolling ? ({ '--roll-dir': state.dir } as React.CSSProperties) : undefined}>
      <span key={`new-${state.n}`} className={rolling ? 'roll-new' : undefined} suppressHydrationWarning>
        {value}
      </span>
      {rolling && (
        <span
          key={`old-${state.n}`}
          aria-hidden="true"
          className="roll-old"
          onAnimationEnd={() => setState((s) => (s.n === state.n ? { ...s, prev: null } : s))}
        >
          {state.prev}
        </span>
      )}
    </span>
  )
}
