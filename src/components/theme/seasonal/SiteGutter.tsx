'use client'

import { usePathname } from 'next/navigation'
import { GutterOrnaments } from './GutterOrnaments'

const SKIP = ['/admin', '/checkout', '/preview']

// Margin ornaments for every storefront page, mounted once in app/layout.tsx. Not on /admin or /checkout.
export function SiteGutter() {
  const pathname = usePathname() ?? ''
  if (SKIP.some((p) => pathname === p || pathname.startsWith(p + '/'))) return null
  return <GutterOrnaments page />
}
