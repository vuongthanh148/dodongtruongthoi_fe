'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { ZoomImage } from '@/components/pdp/ZoomImage'
import { ArtPiece } from '@/components/ui/ArtPiece'
import { CameraIcon } from '@/components/product/CameraIcon'
import { ON_WALL, type GalleryPhoto } from '@/lib/gallery-photos'
import { productImageAlt } from '@/lib/image-alt'
import { cloudinaryWidth } from '@/lib/image'
import { scrollBehavior } from '@/lib/motion'

// Phone slide is 295px so the next photo peeks in; a single photo takes the full width (see SINGLE_SIZES). From md the slide is the column (container minus 24px padding each side); from lg minus the 440px buy box and 40px gap (container max 1344px, 32px padding each side).
const MAIN_SIZES = '(min-width: 1024px) min(calc(100vw - 544px), 800px), (min-width: 768px) calc(100vw - 48px), 295px'
const SINGLE_SIZES = MAIN_SIZES.replace('295px', 'calc(100vw - 32px)')

const cloudinaryLoader = ({ src, width }: { src: string; width: number }) => cloudinaryWidth(src, width)

const ART_BGS = ['gold', 'red', 'bronze', 'dark'] as const
const ART_FRAMES = ['bronze', 'gold', 'dark', 'carved'] as const

function pick<T extends string>(list: readonly T[], value: string | undefined, fallback: T): T {
  return (list as readonly string[]).includes(value ?? '') ? (value as T) : fallback
}

// Photos in /public have one size; only Cloudinary photos go through the loader.
const isLocal = (src: string) => src.startsWith('/')

interface ProductGalleryProps {
  title: string
  images: GalleryPhoto[]
  /** Chosen options; only used to tint the placeholder of a product with no photo. */
  attrs: Record<string, string>
  /** `/preview?painting=…&size=…`, or null when the chosen size cannot be shown in the room. */
  cameraHref: string | null
}

const CAMERA_LINK =
  'inline-flex min-h-11 items-center gap-2 font-body text-body font-semibold text-[var(--accent)] no-underline'

// Main photo (zoom, swipe, arrow keys), thumbnails from md up, snap slider with a counter on the phone.
export function ProductGallery({ title, images, attrs, cameraHref }: ProductGalleryProps) {
  const [active, setActive] = useState(0)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const touchStartX = useRef<number | null>(null)
  const count = images.length > 0 ? images.length : 1
  const artBg = pick(ART_BGS, attrs['bg_tone'], 'gold')
  const artFrame = pick(ART_FRAMES, attrs['frame'], 'bronze')

  const altOf = (photo: GalleryPhoto, i: number) =>
    photo.known ? `${title}, ${photo.label.toLocaleLowerCase('vi')}` : productImageAlt(title, i, images.length)

  // Distance from one slide to the next (slide width plus the phone gap).
  function step(track: HTMLDivElement): number {
    const [a, b] = [track.children[0], track.children[1]] as Array<HTMLElement | undefined>
    return a && b ? b.offsetLeft - a.offsetLeft : track.clientWidth
  }

  function goTo(index: number) {
    const track = trackRef.current
    if (!track) return
    const next = Math.max(0, Math.min(index, count - 1))
    track.scrollTo({ left: step(track) * next, behavior: scrollBehavior() })
    setActive(next)
  }

  function onTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const startX = touchStartX.current
    const endX = event.changedTouches[0]?.clientX
    touchStartX.current = null
    if (startX === null || endX === undefined) return
    const deltaX = startX - endX
    if (deltaX > 35) goTo(active + 1)
    else if (deltaX < -35) goTo(active - 1)
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const target =
      event.key === 'ArrowRight' ? active + 1 : event.key === 'ArrowLeft' ? active - 1 : event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : null
    if (target === null) return
    event.preventDefault()
    goTo(target)
  }

  return (
    <div className="min-w-0">
      <div
        ref={trackRef}
        data-gallery-track=""
        className="noscroll relative flex gap-2 overflow-x-auto md:gap-0"
        style={{ scrollSnapType: 'x mandatory' }}
        tabIndex={0}
        role="region"
        aria-label="Ảnh sản phẩm"
        onTouchStart={(e) => {
          touchStartX.current = e.changedTouches[0]?.clientX ?? null
        }}
        onTouchEnd={onTouchEnd}
        onKeyDown={onKeyDown}
        onScroll={(e) => {
          const track = e.currentTarget
          setActive(Math.min(Math.round(track.scrollLeft / step(track)), count - 1))
        }}
      >
        {images.length > 0 ? (
          images.map((image, index) => (
            <div
              key={image.id}
              className={`aspect-[19/10] ${images.length > 1 ? 'flex-[0_0_295px]' : 'flex-[0_0_100%]'} snap-start overflow-hidden rounded-[8px] bg-[var(--bg-surface-sunk)] [scroll-snap-stop:always] md:flex-[0_0_100%]`}
            >
              <ZoomImage src={image.url} alt={altOf(image, index)}>
                <Image
                  src={image.url}
                  alt={altOf(image, index)}
                  width={1200}
                  height={632}
                  loader={cloudinaryLoader}
                  unoptimized={isLocal(image.url)}
                  sizes={images.length > 1 ? MAIN_SIZES : SINGLE_SIZES}
                  priority={index === 0}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  className="h-full w-full object-contain"
                />
              </ZoomImage>
            </div>
          ))
        ) : (
          <div className="flex min-w-full items-center justify-center overflow-hidden rounded-[8px] bg-[var(--bg-surface-sunk)]">
            <ArtPiece bg={artBg} frame={artFrame} label="" pad={12} aspect="19/10" />
          </div>
        )}
      </div>

      {/* Phone: the camera link and the counter on one row. */}
      <div className="flex min-h-11 items-center justify-between md:hidden">
        {count > 1 && (
          <p className="order-2 m-0 text-[14px] text-[var(--text-muted-strong)]">
            {images[active].known ? `${images[active].label} · ` : 'Ảnh '}
            {active + 1}/{count}
          </p>
        )}
        {cameraHref && (
          <Link href={cameraHref} className={CAMERA_LINK}>
            <CameraIcon />
            Xem bằng camera
          </Link>
        )}
      </div>

      {/* Tablet and desktop: one tile per photo, the camera link last. */}
      {(images.length > 1 || cameraHref) && (
        <div className="mt-2 hidden gap-2 md:grid md:auto-cols-[minmax(96px,150px)] md:grid-flow-col md:items-start md:overflow-x-auto md:pb-1">
          {images.length > 1 &&
            images.map((image, index) => {
              const on = index === active
              return (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-pressed={on}
                  aria-label={`Xem ảnh: ${image.label}`}
                  className="cursor-pointer border-0 bg-transparent p-0 text-center"
                >
                  <span
                    className={`relative block h-20 overflow-hidden rounded-[6px] bg-[var(--bg-surface-alt)] ${
                      on ? 'border-[3px] border-[var(--accent)]' : 'border border-[var(--border)]'
                    }`}
                  >
                    <Image src={image.url} alt="" fill sizes="150px" loader={cloudinaryLoader} unoptimized={isLocal(image.url)} className={image.label === ON_WALL ? 'object-contain' : 'object-cover'} />
                  </span>
                  <span
                    className={`mt-1 block text-[14px] leading-[18px] ${on ? 'font-bold text-[var(--accent)]' : 'text-[var(--text-primary)]'}`}
                  >
                    {on ? '✓ ' : ''}{image.label}
                  </span>
                </button>
              )
            })}
          {cameraHref && (
            <Link href={cameraHref} className="text-center no-underline">
              <span className="grid h-20 place-items-center rounded-[6px] border border-[var(--accent)] bg-[var(--bg-card)] text-[var(--accent)]">
                <CameraIcon />
              </span>
              <span className="mt-1 block text-[14px] font-semibold leading-[18px] text-[var(--accent)]">Xem bằng camera</span>
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
