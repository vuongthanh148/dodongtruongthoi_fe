'use client'

import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { RotateButton } from './RotateButton'
import { corsFor, composePhoto, loadImage, type WallPhoto } from './image-utils'
import { frameScale, keepInside, pinchDist, pixelsPerCm, span } from '@/lib/preview-geometry'

/** Offset of the painting's centre from the frame's centre, in long sides of the camera frame. */
export interface Pos {
  x: number
  y: number
}

export interface StageHandle {
  /** What the stage shows right now, without the painting (a still taken from the live camera). */
  grab: () => Promise<WallPhoto>
  /** The still with the painting, shadow and bottom bar. */
  make: (caption: string) => Promise<string>
}

interface Props {
  stream: MediaStream | null
  photo: WallPhoto | null
  paintingSrc: string
  paintingAlt: string
  boxW: number
  boxH: number
  dist: number
  setDist: (d: number) => void
  pos: Pos
  setPos: (p: Pos) => void
  onSnap?: () => void
}

const CamIcon = () => (
  <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
    <circle cx="12" cy="13.5" r="3.8" />
  </svg>
)

type Grab = { two: number; dist: number } | { x: number; y: number; pos: Pos } | null

// Camera (stream) or a still (photo). Touching anywhere drags the painting; two fingers change the distance.
export const PreviewStage = forwardRef<StageHandle, Props>(function PreviewStage(
  { stream, photo, paintingSrc, paintingAlt, boxW, boxH, dist, setDist, pos, setPos, onSnap },
  api
) {
  const box = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const pts = useRef<Record<number, Pos>>({})
  const grabState = useRef<Grab>(null)
  const [size, setSize] = useState<[number, number]>([0, 0])
  const [feed, setFeed] = useState<{ w: number; h: number; long: number } | null>(null)

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setSize([el.clientWidth, el.clientHeight])
    measure()
    if (!window.ResizeObserver) return
    const o = new ResizeObserver(measure)
    o.observe(el)
    return () => o.disconnect()
  }, [])

  useEffect(() => {
    const v = video.current
    if (!v || !stream) return
    v.srcObject = stream
    v.play()?.catch(() => {})
    return () => {
      v.srcObject = null
    }
  }, [stream])

  const [W, H] = size
  const src = stream ? feed : photo
  // A still taken before the phone was turned is shown whole, not cropped to the new shape.
  const cover = Boolean(stream || (photo?.fit && photo.w > photo.h === W > H))
  const s = src ? frameScale(W, H, src.w, src.h, cover) : 0
  const ppc = src ? pixelsPerCm(src.long, s, dist) : 0
  const pw = boxW * ppc
  const ph = boxH * ppc
  const longPx = src ? src.long * s : 0
  const seenW = src ? Math.min(W, src.w * s) : W
  const seenH = src ? Math.min(H, src.h * s) : H
  const inside = (p: Pos): Pos => ({ x: keepInside(p.x, seenW, longPx), y: keepInside(p.y, seenH, longPx) })
  const at = inside(pos)

  useImperativeHandle(api, () => ({
    grab: async () => {
      if (!src || !s) throw new Error('not ready')
      const w = Math.round(W / s)
      const h = Math.round(H / s)
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      const el = stream ? video.current : await loadImage(photo!.src)
      if (!el) throw new Error('not ready')
      c.getContext('2d')?.drawImage(el, (w - src.w) / 2, (h - src.h) / 2, src.w, src.h)
      return { src: c.toDataURL('image/jpeg', 0.9), w, h, long: src.long, fit: true }
    },
    make: async (caption) => {
      if (!photo || !s) throw new Error('not ready')
      return composePhoto({ photo, posX: at.x, posY: at.y, dist, paintingSrc, boxW, boxH, caption })
    },
  }))

  // The page can be zoomed by CSS transforms: pointer deltas are in screen px, layout is in CSS px.
  const zoom = () => {
    const el = box.current
    return el ? el.getBoundingClientRect().width / el.clientWidth || 1 : 1
  }
  const begin = () => {
    const a = Object.values(pts.current)
    grabState.current = a.length === 2 ? { two: span(a[0], a[1]), dist } : a.length === 1 ? { x: a[0].x, y: a[0].y, pos: at } : null
  }
  const down = (e: RPointerEvent<HTMLDivElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {}
    pts.current[e.pointerId] = { x: e.clientX, y: e.clientY }
    begin()
  }
  const move = (e: RPointerEvent<HTMLDivElement>) => {
    const g = grabState.current
    if (!pts.current[e.pointerId] || !g || !longPx) return
    pts.current[e.pointerId] = { x: e.clientX, y: e.clientY }
    const a = Object.values(pts.current)
    if ('two' in g) {
      if (a.length === 2) setDist(pinchDist(g.dist, g.two, span(a[0], a[1])))
    } else {
      const z = zoom()
      setPos(inside({ x: g.pos.x + (e.clientX - g.x) / z / longPx, y: g.pos.y + (e.clientY - g.y) / z / longPx }))
    }
  }
  const up = (e: RPointerEvent<HTMLDivElement>) => {
    delete pts.current[e.pointerId]
    begin()
  }

  const fill = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: cover ? 'cover' : 'contain', display: 'block', pointerEvents: 'none' } as const
  const readFeed = (v: HTMLVideoElement) => {
    if (v.videoWidth) setFeed({ w: v.videoWidth, h: v.videoHeight, long: Math.max(v.videoWidth, v.videoHeight) })
  }

  return (
    <div
      ref={box}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      className="min-h-[260px] max-lg:landscape:row-span-2 max-lg:landscape:min-h-0 lg:min-h-[640px]"
      style={{ position: 'relative', flex: '1 1 0', width: '100%', overflow: 'hidden', background: '#1d120b', touchAction: 'none', cursor: 'grab', userSelect: 'none', WebkitUserSelect: 'none' }}
    >
      {stream ? (
        <video ref={video} muted playsInline autoPlay onLoadedMetadata={(e) => readFeed(e.currentTarget)} onResize={(e) => readFeed(e.currentTarget)} style={fill} />
      ) : photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo.src} alt="Tường nhà" draggable={false} style={fill} />
      ) : null}
      {s > 0 && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={paintingSrc}
          crossOrigin={corsFor(paintingSrc)}
          alt={paintingAlt}
          draggable={false}
          style={{
            position: 'absolute',
            maxWidth: 'none',
            left: W / 2 + at.x * longPx - pw / 2,
            top: H / 2 + at.y * longPx - ph / 2,
            width: pw,
            height: ph,
            pointerEvents: 'none',
            boxShadow: `0 ${ppc * 3}px ${ppc * 7}px rgba(20,10,5,.5), 0 1px 2px rgba(20,10,5,.5)`,
          }}
        />
      )}
      <span
        style={{ position: 'absolute', left: '50%', top: 12, transform: 'translateX(-50%)', whiteSpace: 'nowrap', padding: '4px 12px', borderRadius: 999, background: 'rgba(20,10,5,.72)', color: '#fffdf7', fontSize: 15, lineHeight: '22px', pointerEvents: 'none' }}
      >
        Kéo tranh để đổi chỗ
      </span>
      <RotateButton />
      {onSnap && (
        <button
          type="button"
          aria-label="Chụp"
          onClick={onSnap}
          onPointerDown={(e) => e.stopPropagation()}
          className="bottom-3 max-lg:landscape:bottom-[calc(12px+env(safe-area-inset-bottom))]"
          style={{ position: 'absolute', left: '50%', width: 64, height: 64, marginLeft: -32, padding: 0, borderRadius: '50%', border: '4px solid #fffdf7', background: 'var(--accent, #8a1a14)', boxShadow: '0 0 0 1px rgba(20,10,5,.5), 0 2px 8px rgba(0,0,0,.4)', color: '#fffdf7', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
        >
          <CamIcon />
        </button>
      )}
    </div>
  )
})

export { CamIcon }
