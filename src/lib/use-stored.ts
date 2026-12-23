'use client'

import { useState, useSyncExternalStore } from 'react'
import { STORAGE_EVENT, parseCart, parseSaved, readCartRaw, readSavedRaw } from '@/lib/storage'
import type { CartItem, SavedProductVariant } from '@/lib/types'

// The cart and the saved list live in localStorage. Screens read them through these hooks, so what is shown
// is always what is really stored: a write that failed simply never shows up, and nothing needs rolling back.

const EMPTY_CART: CartItem[] = []
const EMPTY_SAVED: SavedProductVariant[] = []

function subscribe(onChange: () => void) {
  window.addEventListener(STORAGE_EVENT, onChange) // writes on this tab
  window.addEventListener('storage', onChange) // writes from other tabs
  return () => {
    window.removeEventListener(STORAGE_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

// useSyncExternalStore needs the same object back while nothing changed, so the parsed list is cached by the raw string.
function makeSnapshot<T>(readRaw: () => string | null, parse: (raw: string | null) => T[]) {
  let lastRaw: string | null | undefined
  let last: T[] = []
  return () => {
    const raw = readRaw()
    if (raw !== lastRaw) {
      lastRaw = raw
      last = parse(raw)
    }
    return last
  }
}

const cartSnapshot = makeSnapshot(readCartRaw, parseCart)
const savedSnapshot = makeSnapshot(readSavedRaw, parseSaved)

/** The stored cart. Empty on the server and during hydration; use useMounted() to tell "not read yet" from "empty". */
export function useCart(): CartItem[] {
  return useSyncExternalStore(subscribe, cartSnapshot, () => EMPTY_CART)
}

export function useSaved(): SavedProductVariant[] {
  return useSyncExternalStore(subscribe, savedSnapshot, () => EMPTY_SAVED)
}

const noSubscribe = () => () => {}

/** False on the server and during hydration, true afterwards. */
export function useMounted(): boolean {
  return useSyncExternalStore(noSubscribe, () => true, () => false)
}

/**
 * Counts how many times `value` has changed since the first value seen while `ready` (first read does not count).
 * Used to restart a small animation only for real changes, never on load.
 */
export function useChangeKey(value: number, ready = true): number {
  const [state, setState] = useState<{ seen: number | null; key: number }>({ seen: null, key: 0 })
  if (ready && state.seen !== value) {
    setState({ seen: value, key: state.seen === null ? 0 : state.key + 1 })
  }
  return state.key
}
