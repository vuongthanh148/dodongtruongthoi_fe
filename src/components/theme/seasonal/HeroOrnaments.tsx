'use client'

import { LightString } from './LightString'
import { Orn } from './Orn'
import { useSeasonal } from './useSeasonal'

// Inside the tablet banner, in the right-hand zone the CMS photo is kept out of: a peach branch (Tết) or two small trees
// (Giáng sinh) and, for Giáng sinh, a light string along the top edge. Never over the headline, the button or the photo.
export function HeroOrnaments() {
  const art = useSeasonal()
  if (!art) return null
  const branch = art.heroBranch
  return (
    <>
      <Orn src={branch.src} h={branch.h} right={branch.right} top={branch.top} bottom={branch.bottom} className="z-[2]" style={{ objectPosition: 'right bottom' }} />
      {art.heroLights && <LightString {...art.heroLights} className="z-[2]" />}
    </>
  )
}
