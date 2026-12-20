'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { Container } from '@/components/layout/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'
import {
  CRAFT_DETAIL_COPY,
  CRAFT_DETAIL_HOTSPOTS,
  CRAFT_DETAIL_IMAGE,
  CRAFT_DETAIL_IMAGE_ALT,
  CRAFT_STEPS,
  type CraftDetailHotspot,
} from '@/lib/content-data'


// One close-up shown large with its caption. Desktop: hover magnifies under the pointer. Touch: tap toggles the zoom;
// vertical scrolling is never captured (touch-action: pan-y). The frame has a fixed aspect ratio, so nothing shifts.
function ZoomViewer({ hotspot }: { hotspot: CraftDetailHotspot }) {
  const [zoom, setZoom] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')
  const touch = useRef(false)

  const track = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`)
  }

  return (
    <figure className="m-0 rounded-[var(--r-lg)] bg-[var(--bg-card)] p-2 shadow-[var(--shadow-soft)] md:p-2.5">
      <div
        className="relative aspect-[3/2] touch-pan-y overflow-hidden rounded-[var(--r-md)] bg-[var(--bg-surface-alt)]"
        style={{ cursor: zoom ? 'zoom-out' : 'zoom-in' }}
        onPointerEnter={(e) => {
          touch.current = e.pointerType !== 'mouse'
          if (!touch.current) { track(e); setZoom(true) }
        }}
        onPointerMove={(e) => { if (e.pointerType === 'mouse') track(e) }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') setZoom(false) }}
        onClick={(e) => {
          if (!touch.current) return
          const r = e.currentTarget.getBoundingClientRect()
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`)
          setZoom((z) => !z)
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={hotspot.image}
          src={hotspot.image}
          alt={hotspot.imageAlt}
          draggable={false}
          className="absolute inset-0 h-full w-full select-none object-cover transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: zoom ? 'scale(2)' : 'scale(1)', transformOrigin: origin }}
        />
        <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-[rgba(20,14,9,0.7)] px-2.5 py-1 text-[12px] text-white">
          {zoom ? 'Chạm để thu nhỏ' : 'Rê chuột hoặc chạm để phóng to'}
        </span>
      </div>
      <figcaption className="px-1.5 pb-1 pt-2.5">
        <div className="text-[15px] font-semibold md:text-[16px]">{hotspot.n}. {hotspot.title}</div>
        <p className="m-0 mt-1 text-pretty text-[14px] leading-[1.55] text-[var(--text-secondary)]">{hotspot.body}</p>
      </figcaption>
    </figure>
  )
}

// "Nhìn gần từng đường chạm": the whole Cội Nguồn painting with numbered pins, four close-ups of it,
// then the six craft steps with their description (the earlier, fuller design, now with the soft card styling).
export function CraftDetailSection() {
  const [active, setActive] = useState(CRAFT_DETAIL_HOTSPOTS[0]?.n ?? 1)
  if (CRAFT_STEPS.length === 0) return null
  const activeSpot = CRAFT_DETAIL_HOTSPOTS.find((h) => h.n === active) ?? CRAFT_DETAIL_HOTSPOTS[0]

  return (
    <Container>
      <section className="mt-6 md:mt-8">
        <SectionTitle title={CRAFT_DETAIL_COPY.title} action={{ label: 'Xem làng nghề', href: '/craft-village' }} />

        <div className="mt-2 grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center lg:gap-8">
          <div className="relative overflow-hidden rounded-[var(--r-lg)] bg-[var(--bg-surface-alt)] shadow-[var(--shadow-soft)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={CRAFT_DETAIL_IMAGE} alt={CRAFT_DETAIL_IMAGE_ALT} className="block w-full" />
            {CRAFT_DETAIL_HOTSPOTS.map((h) => (
              <button
                key={h.n}
                type="button"
                onClick={() => setActive(h.n)}
                aria-label={h.title}
                aria-pressed={active === h.n}
                className={`absolute grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-2 border-[var(--bg-card)] p-0 text-[14px] font-bold transition-all duration-200 md:h-9 md:w-9 ${
                  active === h.n
                    ? 'bg-[var(--gold)] text-[var(--text-primary)] shadow-[0_0_0_6px_var(--border-gold)]'
                    : 'bg-[rgba(20,14,9,0.72)] text-[var(--bg-card)] shadow-[0_4px_10px_rgba(0,0,0,0.3)]'
                }`}
                style={{ left: `clamp(20px, ${h.x * 100}%, calc(100% - 20px))`, top: `clamp(20px, ${h.y * 100}%, calc(100% - 20px))` }}
              >
                {h.n}
              </button>
            ))}
          </div>

          <div className="flex min-w-0 flex-col gap-3">
            <ZoomViewer hotspot={activeSpot} />
            <div className="grid grid-cols-4 gap-2 lg:gap-3">
              {CRAFT_DETAIL_HOTSPOTS.map((h) => (
                <button
                  key={h.n}
                  type="button"
                  onClick={() => setActive(h.n)}
                  aria-label={`Xem cận cảnh: ${h.title}`}
                  aria-pressed={active === h.n}
                  className={`relative aspect-[4/3] cursor-pointer overflow-hidden rounded-[var(--r-md)] bg-[var(--bg-surface-alt)] p-0 transition-shadow duration-200 ${
                    active === h.n ? 'shadow-[0_0_0_2px_var(--gold),var(--shadow-soft)]' : 'opacity-80 shadow-[var(--shadow-soft)]'
                  }`}
                >
                  <Image src={h.image} alt="" fill sizes="(min-width: 1024px) 10vw, 22vw" className="object-cover" />
                  <span className="absolute left-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-[rgba(20,14,9,0.7)] text-[11px] font-bold text-[var(--text-on-dark)]">{h.n}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-[var(--r-lg)] bg-[var(--tint-accent)] p-4 md:mt-8 md:p-6">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h3 className="m-0 text-[17px] font-semibold md:text-[18px]">{CRAFT_DETAIL_COPY.stepsTitle}</h3>
            <p className="m-0 max-w-[560px] text-[13px] leading-[1.5] text-[var(--text-muted-strong)]">{CRAFT_DETAIL_COPY.note}</p>
          </div>
          <ol className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {CRAFT_STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-3 rounded-[var(--r-md)] bg-[var(--bg-card)] p-3.5 shadow-[var(--shadow-soft)] md:p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--tint-accent)] text-[16px] font-semibold text-[var(--accent)]">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <div className="text-[16px] font-semibold leading-[1.3]">{step.title}</div>
                  <div className="mt-1 text-pretty text-[14px] leading-[1.55] text-[var(--text-secondary)]">{step.body}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </Container>
  )
}
