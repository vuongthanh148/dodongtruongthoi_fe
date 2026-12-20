'use client'

import { LightString } from './LightString'
import { useSeasonal } from './useSeasonal'

// Watermark: top-right under the button row from 1280px (design position); below that it moves to the bottom-right corner
// and shrinks so it stays clear of the link columns. Behind all text at 9% opacity.
// Inside the footer: Christmas light string at the top edge and the faint gold watermark (branch / trees) behind the content.
// The footer is `position:relative; overflow:hidden` under seasonal themes (globals.css), its content sits above (relative).
export function FooterOrnaments() {
  const art = useSeasonal()
  if (!art) return null
  return (
    <>
      {art.footLights && (
        <>
          <LightString {...art.footLights.lg} className="max-md:hidden" />
          <LightString {...art.footLights.sm} className="md:hidden" />
        </>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        data-orn="watermark"
        src={art.watermark}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute -right-8 bottom-0 w-[140px] select-none opacity-[0.09] md:right-0 md:w-[200px] min-[1280px]:bottom-auto min-[1280px]:top-[132px] min-[1280px]:w-[440px]"
      />
    </>
  )
}
