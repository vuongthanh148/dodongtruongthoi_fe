import type { ReactNode } from 'react'

// Tết ornaments laid over the edges and corners of the normal homepage hero. They are absolutely positioned
// inside a box that mirrors the hero's own size, so they never take space, shift layout or scroll sideways.
// All are decorative (aria-hidden, no pointer events) and sit in the hero's empty margins, clear of the copy and painting.
const DIR = '/themes/tet/'

function Deco({ src, w, h, className }: { src: string; w: number; h: number; className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`${DIR}${src}.webp`} alt="" aria-hidden="true" draggable={false} loading="lazy" decoding="async" width={w} height={h} className={`pointer-events-none absolute select-none ${className}`} />
  )
}

export function TetEdgeDecor({ children }: { children: ReactNode }) {
  return (
    <div className="relative [overflow-x:clip]" data-tet-edge-decor>
      {children}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-[5] mx-auto h-full w-full max-w-[1344px] px-4 md:px-6 lg:px-8">
        {/* same top offset and height as the hero (mt-2 / md:mt-3 and HEIGHT in HomeHero) */}
        <div className="relative mt-2 h-[216px] md:mt-3 md:h-[260px] lg:h-[320px]">
          {/* Everything sits in the banner's empty edges: bottom-left under the button, top-right over the photo's corner. */}
          <div className="absolute inset-y-0 left-0 right-0 lg:right-[360px]">
            {/* peach branch: top-right corner, root on the edge growing toward the centre (short on phones, long from tablet up) */}
            <Deco src="canh-dao-ngan" w={700} h={389} className="right-0 top-2 h-auto w-[78px] md:hidden" />
            <Deco src="canh-dao-dai" w={1180} h={1301} className="right-0 top-0 hidden h-auto w-[104px] -scale-y-100 md:block" />
            {/* couplet and lantern string hang from the top edge beside the branch (tablet and up) */}
            <Deco src="cau-doi-phai" w={332} h={1100} className="right-[116px] top-0 hidden h-[92px] w-auto md:block" />
            <Deco src="den-long" w={157} h={760} className="right-[156px] top-0 hidden h-[84px] w-auto md:block" />
            {/* phone: one small lantern at the top-left corner, above the copy */}
            <Deco src="den-long" w={157} h={760} className="left-2.5 top-0 h-[40px] w-auto md:hidden" />
            {/* bottom-left corner, under the button: lion, lì xì, bánh chưng */}
            <Deco src="lan" w={485} h={640} className="bottom-1 left-2.5 h-[40px] w-auto md:h-[52px]" />
            <Deco src="li-xi-2" w={418} h={760} className="bottom-1 left-[52px] h-[40px] w-auto md:left-[66px] md:h-[52px]" />
            <Deco src="banh-chung" w={800} h={678} className="bottom-1 left-[84px] h-auto w-[46px] md:left-[104px] md:w-[60px]" />
          </div>
        </div>
      </div>
    </div>
  )
}
