'use client'

import { LightString } from './LightString'
import { Orn } from './Orn'
import { useSeasonal } from './useSeasonal'

// Inside the CMS banner, in the right-hand zone the CMS photo is kept out of: a peach branch (Tết) or two small trees (Giáng sinh)
// and, for Giáng sinh, a light string along the top edge. Never over the headline, the button or the photo. None on phones:
// there the photo takes the full width.
export function HeroOrnaments() {
  const art = useSeasonal()
  if (!art) return null
  const b = art.heroBranch
  const one = (key: 'lg' | 'md', cls: string) => {
    const o = b[key]
    return <Orn key={key} src={o.src} h={o.h} right={o.right} top={o.top} bottom={o.bottom} eager fetchPriority="low" className={`z-[2] ${cls}`} style={{ objectPosition: 'right bottom' }} />
  }
  return (
    <>
      {one('lg', 'max-lg:hidden')}
      {one('md', 'hidden md:block lg:hidden')}
      {art.heroLights && (
        <>
          <LightString {...art.heroLights.lg} className="z-[2] max-lg:hidden" />
          <LightString {...art.heroLights.md} className="z-[2] hidden md:block lg:hidden" />
        </>
      )}
    </>
  )
}
