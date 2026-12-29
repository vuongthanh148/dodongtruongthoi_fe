'use client'

import { SOCIAL_LINKS } from '@/lib/constants'
import { LightString } from './LightString'
import { Orn } from './Orn'
import { useSeasonal } from './useSeasonal'
import type { LightsSpec, OrnItem } from '@/lib/seasonal'

// Responsive visibility per column count: the tile spans the empty cells left at the end of the product grid.
const SM: Record<number, string> = { 0: 'hidden', 1: 'flex col-span-1' }
const MD: Record<number, string> = { 0: 'md:hidden', 1: 'md:flex md:col-span-1', 2: 'md:flex md:col-span-2' }
const LG: Record<number, string> = { 0: 'lg:hidden', 1: 'lg:flex lg:col-span-1', 2: 'lg:flex lg:col-span-2', 3: 'lg:flex lg:col-span-3' }

/** Classes for the tile (or for the content it replaces) given the empty cell counts at 2 / 3 / 4 columns. */
export function tileClasses(e2: number, e3: number, e4: number): string {
  return `${SM[e2] ?? 'hidden'} ${MD[e3] ?? 'md:hidden'} ${LG[e4] ?? 'lg:hidden'}`
}

function Extras({ items }: { items: Array<OrnItem | { lights: LightsSpec }> }) {
  return (
    <>
      {items.map((o, i) =>
        'lights' in o ? (
          <LightString key={i} {...o.lights} />
        ) : (
          <Orn key={i} src={o.src} h={o.h} left={o.left} right={o.right} top={o.top} />
        ),
      )}
    </>
  )
}

// Seasonal greeting in the empty cell(s) at the end of the product grid. Same copy and positions as the approved design.
export function GreetingTile({ e2, e3, e4 }: { e2: number; e3: number; e4: number }) {
  const art = useSeasonal()
  if (!art) return null
  const t = art.tile
  return (
    <a
      data-filler=""
      href={SOCIAL_LINKS.zalo}
      target="_blank"
      rel="noreferrer"
      className={`${tileClasses(e2, e3, e4)} relative min-w-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-lg p-2.5 text-center text-[var(--text-on-dark)] outline outline-1 -outline-offset-4 outline-[var(--inlay)] md:gap-2 md:p-4 md:-outline-offset-6 lg:max-xl:gap-1 lg:max-xl:p-3`}
      style={{ background: 'var(--bg-dark)', backgroundImage: 'var(--bar-pattern, none), var(--surface-sheen, none)' }}
    >
      <span className="contents max-md:hidden lg:max-xl:hidden">
        <Extras items={t.extra.lg} />
      </span>
      <span className="contents md:max-lg:hidden xl:hidden">
        <Extras items={t.extra.sm} />
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img data-orn="" src={t.img} alt="" aria-hidden="true" loading="lazy" decoding="async" className="dd-orn relative h-[58px] w-auto md:h-[104px] lg:max-xl:h-[68px]" />
      <span className="font-heading text-[15px] font-semibold leading-[1.2] text-[var(--gold)] md:text-[24px] lg:max-xl:text-[19px]">{t.title}</span>
      <span className="text-[12px] text-[var(--text-on-dark-muted)] md:text-[14px]">{t.sub}</span>
      <span className="flex items-center text-[14px] font-semibold underline md:min-h-6">
        <span className="md:hidden">{t.ctaSm} →</span>
        <span className="max-md:hidden">{t.cta} →</span>
      </span>
    </a>
  )
}
