import { useEffect, useState } from 'react'
import { cloudinaryWidth } from '@/lib/image'
import type { Banner } from '@/lib/storefront-api'

/** The banner's link, or null: old rows hold the words "null" and "undefined". */
export function bannerLink(banner: Banner): string | null {
  const href = banner.linkUrl?.trim()
  return href && href !== 'null' && href !== 'undefined' ? href : null
}

/** True once the photo is known to be portrait. Asks for a 64px copy: only its shape matters. */
export function usePortrait(url: string): boolean {
  const [portrait, setPortrait] = useState(false)
  useEffect(() => {
    let alive = true
    const img = new window.Image()
    img.onload = () => {
      if (alive) setPortrait(img.naturalHeight > img.naturalWidth * 1.1)
    }
    img.src = cloudinaryWidth(url, 64)
    return () => {
      alive = false
    }
  }, [url])
  return portrait
}
