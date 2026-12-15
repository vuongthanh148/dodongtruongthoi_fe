'use client'

import { useState } from 'react'
import { imgUrl } from '@/lib/image'

interface ArticleImageProps {
  src?: string
  alt: string
  /** Box ratio used by cards and the hero, e.g. "16/10". Omit to let the image keep its own ratio. */
  ratio?: string
  eager?: boolean
  className?: string
  sizes?: string
}

// Article picture. Shown at its own ratio (or fitted whole inside `ratio` with object-contain for cards),
// with a branded fallback only when there is no source or the file fails to load, never a broken icon.
export function ArticleImage({ src, alt, ratio, eager = false, className = '' }: ArticleImageProps) {
  const [failed, setFailed] = useState(false)
  const boxed = !!ratio
  // Cloudinary originals are 1.5–2 MB; serve a resized, auto-format copy.
  const url = src && src.includes('res.cloudinary.com') && src.includes('/upload/') ? imgUrl(src, { w: 1400 }) : src

  if (!src || failed) {
    return <div role="img" aria-label={alt} className={`bronze-art dark w-full ${className}`} style={{ aspectRatio: ratio ?? '16/9' }} />
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={`block w-full bg-[var(--bg-surface-alt)] ${boxed ? 'h-full object-contain' : 'h-auto'} ${className}`}
      style={boxed ? { aspectRatio: ratio } : undefined}
    />
  )
}
