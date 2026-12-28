import type { CSSProperties } from 'react'

const px = (v: number | string | undefined) => (typeof v === 'number' ? `${v}px` : v)

// One decorative picture, absolutely positioned in an empty zone. Never takes space, never receives clicks (CSS .dd-orn),
// hidden (not removed) by the "Tắt hiệu ứng" toggle so the layout never shifts.
export function Orn({
  src,
  w,
  h,
  left,
  right,
  top,
  bottom,
  className = '',
  style,
  eager,
  fetchPriority,
}: {
  src: string
  w?: number
  h?: number
  left?: number | string
  right?: number | string
  top?: number | string
  bottom?: number | string
  className?: string
  style?: CSSProperties
  eager?: boolean
  fetchPriority?: 'low'
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      data-orn=""
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={fetchPriority}
      decoding="async"
      className={`dd-orn absolute ${className}`}
      style={{ width: w, height: h, objectFit: 'contain', left: px(left), right: px(right), top: px(top), bottom: px(bottom), ...style }}
    />
  )
}
