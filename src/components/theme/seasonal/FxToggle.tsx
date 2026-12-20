'use client'

import { useFx } from './fx'
import { useSeasonal } from './useSeasonal'

export function FxToggle({ className = '' }: { className?: string }) {
  const art = useSeasonal()
  const { fx, toggle } = useFx()
  if (!art) return null
  return (
    <button type="button" onClick={toggle} suppressHydrationWarning className={`cursor-pointer underline ${className}`}>
      {fx ? 'Tắt hiệu ứng' : 'Bật hiệu ứng'}
    </button>
  )
}
