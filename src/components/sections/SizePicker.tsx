'use client'

import Link from 'next/link'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Container } from '@/components/layout/Container'
import { LivingRoom } from '@/components/room/LivingRoom'
import { useGlide } from '@/components/room/useGlide'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { buildPreviewPath } from '@/lib/preview-query'
import { roomPhoto, type RoomPhoto } from '@/lib/room-photos'
import {
  ROOM_SIZES,
  WALL_DEFAULT,
  WALL_MAX,
  WALL_MIN,
  WALL_STEP,
  clampWall,
  fits,
  metres,
  paintingBox,
  resolveSize,
  suggestedSize,
} from '@/lib/room-fit'
import { shortTitle } from '@/lib/short-title'
import { variantPrice } from '@/lib/sku'
import type { Product } from '@/lib/types'

const DEFAULT_PRODUCT = 'coi-nguon-que-huong'

/** 7000000 -> "7 triệu", 13500000 -> "13,5 triệu". */
function trieu(vnd: number): string {
  const v = Math.round((vnd / 1_000_000) * 100) / 100
  return `${String(v).replace('.', ',')} triệu`
}

const CamIcon = () => (
  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
    <circle cx="12" cy="13.5" r="3.8" />
  </svg>
)

const ROW = 'flex items-center justify-between gap-3 text-body leading-6 md:text-[17px] md:leading-[26px]'

interface Option {
  product: Product
  /** One per size, in the order of ROOM_SIZES. */
  photos: RoomPhoto[]
}

// "Chọn kích thước tranh": pick a painting and the wall width, see the painting hung on a wall drawn to scale.
// Only paintings with a straight-on photo are offered (lib/room-photos.ts). Renders nothing when there are none.
export function SizePicker({ products }: { products: Product[] }) {
  const options = useMemo<Option[]>(
    () =>
      products.flatMap((product) => {
        const photos = ROOM_SIZES.map((s) => roomPhoto(product, s.code))
        return photos.every((p) => p !== null) ? [{ product, photos }] : []
      }),
    [products]
  )
  const uid = useId().replace(/[^a-z0-9]/gi, '')
  const [pickedId, setPickedId] = useState<string | null>(null)
  const [wall, setWall] = useState(WALL_DEFAULT)
  const [own, setOwn] = useState<number | null>(null)
  const radios = useRef<Array<HTMLButtonElement | null>>([])

  // From another page '/#size-picker' lands here after the page is built (the browser may have jumped before fonts loaded).
  useEffect(() => {
    if (window.location.hash !== '#size-picker') return
    const id = requestAnimationFrame(() => document.getElementById('size-picker')?.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(id)
  }, [])

  const current =
    options.find((o) => o.product.id === pickedId) ?? options.find((o) => o.product.id === DEFAULT_PRODUCT) ?? options[0]
  const suggested = suggestedSize(wall)
  const k = resolveSize(wall, own)
  const size = ROOM_SIZES[k]
  const box = current ? paintingBox(k, current.photos[k].ratio) : { w: size.w, h: size.h, filled: true }
  const [wallCm, pw, ph, sh] = useGlide([wall * 100, box.w, box.h, size.h])
  if (!current) return null

  const { product } = current
  const photo = current.photos[k]
  const price = variantPrice(product, size.code, product.defaultVariant)
  const wallText = metres(wall)

  const pick = (i: number) => setOwn(i === suggested ? null : i)
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, from: number) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!dir) return
    e.preventDefault()
    let i = from
    for (let n = 0; n < ROOM_SIZES.length; n++) {
      i = (i + dir + ROOM_SIZES.length) % ROOM_SIZES.length
      if (fits(i, wall)) {
        pick(i)
        radios.current[i]?.focus()
        return
      }
    }
  }

  const cta = 'dd-btn !min-h-11 md:!min-h-12 md:!text-[17px]'

  return (
    <Container>
      <section id="size-picker" className="mt-7 scroll-mt-[72px] md:mt-12 lg:mt-8 lg:scroll-mt-[128px]">
        <SectionTitle title="Chọn kích thước tranh" />
        <div className="grid grid-cols-1 items-center overflow-hidden rounded-lg border border-[var(--border-gold)] bg-[var(--bg-card)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="min-w-0 self-stretch">
            <LivingRoom
              wall={wall}
              wallCm={wallCm}
              paintW={pw}
              paintH={ph}
              sizeH={sh}
              sizeLabel={size.label}
              src={photo.src}
              stretch={box.filled}
              fill
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1 px-3 md:gap-2 pb-3 pt-1 md:p-6">
            <div className={`${ROW} border-b border-[var(--border)]`}>
              <label htmlFor={`${uid}m`} className="flex-none whitespace-nowrap">
                Mẫu tranh
              </label>
              {options.length > 1 ? (
                <span className="relative min-w-0">
                  <select
                    id={`${uid}m`}
                    value={product.id}
                    onChange={(e) => setPickedId(e.target.value)}
                    className="dd-select-plain h-12 max-w-full cursor-pointer text-right text-[16px] md:text-[17px] font-semibold text-[var(--accent)]"
                    style={{ fontFamily: 'inherit', textAlignLast: 'right' }}
                  >
                    {options.map((o) => (
                      <option key={o.product.id} value={o.product.id}>
                        {shortTitle(o.product.title)}
                      </option>
                    ))}
                  </select>
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" className="pointer-events-none absolute right-0.5 top-[17px]">
                    <path d="M4 7l6 6 6-6" fill="none" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              ) : (
                <span id={`${uid}m`} className="min-w-0 py-3 text-right font-semibold text-[var(--accent)]">
                  {shortTitle(product.title)}
                </span>
              )}
            </div>
            <div>
              <div className={`${ROW} mt-1`}>
                <label htmlFor={`${uid}w`}>Chiều ngang tường</label>
                <output htmlFor={`${uid}w`} className="price-num text-[18px] md:text-[20px] font-bold leading-[28px] text-[var(--accent)]">
                  {wallText}
                </output>
              </div>
              <input
                id={`${uid}w`}
                className="dd-range"
                type="range"
                min={WALL_MIN}
                max={WALL_MAX}
                step={WALL_STEP}
                value={wall}
                aria-valuetext={wallText}
                onChange={(e) => setWall(clampWall(Number(e.target.value)))}
              />
            </div>
            <div>
              <div className={`${ROW} mb-1.5`}>
                <span id={`${uid}k`}>Kích thước tranh (cm)</span>
                <span aria-live="polite" className="price-num whitespace-nowrap text-[16px] md:text-[17px] font-bold text-[var(--accent)]">
                  {price !== null ? `Từ ${trieu(price)}` : ''}
                </span>
              </div>
              <div
                role="radiogroup"
                aria-labelledby={`${uid}k`}
                className="mb-2 grid grid-cols-3 overflow-hidden rounded-lg border border-[var(--border-control)]"
              >
                {ROOM_SIZES.map((s, i) => {
                  const on = i === k
                  const ok = fits(i, wall)
                  return (
                    <button
                      key={s.code}
                      ref={(el) => {
                        radios.current[i] = el
                      }}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      tabIndex={on ? 0 : -1}
                      disabled={!ok}
                      onClick={() => pick(i)}
                      onKeyDown={(e) => onKey(e, i)}
                      className={`min-h-[48px] border-solid md:min-h-[52px] border-[var(--border-control)] px-0 py-1 ${
                        on
                          ? 'cursor-pointer bg-[var(--accent)] text-[var(--on-accent,var(--primitive-ivory-50))]'
                          : ok
                            ? 'cursor-pointer bg-transparent text-[var(--text-primary)]'
                            : 'cursor-default bg-[var(--bg-surface-alt)] text-[var(--text-secondary)]'
                      }`}
                      style={{ fontFamily: 'inherit', borderWidth: 0, borderLeftWidth: i ? 1 : 0 }}
                    >
                      <span className="block text-body font-semibold leading-[22px]">{s.label}</span>
                      {(i === suggested || !ok) && <span className="block text-[14px] leading-[18px]">{ok ? 'Phù hợp' : 'Quá rộng'}</span>}
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Link href={buildPreviewPath(product.id, k)} className={cta}>
                <CamIcon />
                Camera
              </Link>
              <Link href={`/products/${product.id}?size=${size.param}`} className={`${cta} dd-btn-solid`}>
                Xem tranh
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Container>
  )
}
