'use client'

import { useSeasonal } from './useSeasonal'

// 2px gold line under a product photo (seasonal themes only).
export function GoldLine() {
  if (!useSeasonal()) return null
  return <span aria-hidden="true" className="block h-[2px] opacity-70" style={{ background: 'linear-gradient(90deg, rgba(214,174,99,0), var(--gold), rgba(214,174,99,0))' }} />
}
