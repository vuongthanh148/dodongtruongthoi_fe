'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Eases between two sets of numbers in 260ms. Visitors who ask for reduced motion get the new numbers at once.
 * The first render (server and client) is the target itself, so there is nothing to animate on load.
 */
export function useGlide(target: readonly number[]): number[] {
  const [value, setValue] = useState<number[]>(() => [...target])
  const now = useRef<number[]>([...target])
  const key = target.join()

  useEffect(() => {
    const to = key.split(',').map(Number)
    const from = now.current
    const set = (n: number[]) => {
      now.current = n
      setValue(n)
    }
    if (from.join() === key) return
    if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      set(to)
      return
    }
    let id = 0
    let t0 = 0
    const tick = (t: number) => {
      t0 = t0 || t
      const p = Math.min(1, (t - t0) / 260)
      const e = 1 - Math.pow(1 - p, 3)
      set(to.map((b, n) => from[n] + (b - from[n]) * e))
      if (p < 1) id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [key])

  return value
}
