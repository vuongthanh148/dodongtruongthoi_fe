'use client'

import { useSyncExternalStore } from 'react'

// Visitor toggle "Tắt hiệu ứng": hides every ornament (visibility:hidden, so nothing shifts), keeps colours and the faint patterns.
// State lives in sessionStorage; the inline script in <head> mirrors it to <html data-fx="off"> before first paint.
export const FX_KEY = 'ddtt-fx-off'

const listeners = new Set<() => void>()
const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}
function readOff(): boolean {
  try {
    return sessionStorage.getItem(FX_KEY) === '1'
  } catch {
    return false
  }
}

/** true while ornaments are visible. Server snapshot is true, so hydration matches the server HTML. */
export function useFx(): { fx: boolean; toggle: () => void } {
  const off = useSyncExternalStore(subscribe, readOff, () => false)
  const toggle = () => {
    const next = !readOff()
    try {
      if (next) sessionStorage.setItem(FX_KEY, '1')
      else sessionStorage.removeItem(FX_KEY)
    } catch {}
    if (next) document.documentElement.setAttribute('data-fx', 'off')
    else document.documentElement.removeAttribute('data-fx')
    listeners.forEach((l) => l())
  }
  return { fx: !off, toggle }
}
