'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconClose } from '@/components/icons'

const HOVER_SCALE = 2.5
const DEEP_SCALE = 4
const MAX_SCALE = 4

const times = (n: number) => `${n.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}×`

// Zoom on the main product image.
// Mouse: hovering zooms 2.5× under the cursor, clicking cycles 2.5× → 4× → 1×.
// Touch and pen: tapping opens a full-screen viewer with pinch, drag and buttons.
export function ZoomImage({ src, alt, children }: { src?: string | null; alt: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const pointerType = useRef<string>('')
  const [scale, setScale] = useState(1)
  const [at, setAt] = useState({ x: 50, y: 50 })
  const [open, setOpen] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  // Set once a mouse zoom starts; the original is never requested before that.
  const [sharp, setSharp] = useState(false)
  const [sharpLoaded, setSharpLoaded] = useState(false)
  if (scale > 1 && !sharp) setSharp(true)

  function track(event: React.PointerEvent) {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    setAt({ x: ((event.clientX - r.left) / r.width) * 100, y: ((event.clientY - r.top) / r.height) * 100 })
  }

  function act() {
    const mouse = pointerType.current
      ? pointerType.current === 'mouse'
      : window.matchMedia('(hover: hover) and (pointer: fine)').matches
    pointerType.current = ''
    if (!mouse) {
      // The small photo that is already on screen (cached), shown in the viewer while the original loads.
      setPreview(ref.current?.querySelector('img')?.currentSrc || null)
      setOpen(true)
    }
    else setScale((s) => (s === 1 ? HOVER_SCALE : s === HOVER_SCALE ? DEEP_SCALE : 1))
  }

  return (
    <div
      ref={ref}
      role="button"
      tabIndex={0}
      aria-label={`Phóng to ảnh: ${alt}`}
      onPointerDown={(e) => {
        pointerType.current = e.pointerType
      }}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return
        track(e)
        setScale(HOVER_SCALE)
      }}
      onPointerMove={(e) => {
        if (e.pointerType === 'mouse') track(e)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setScale(1)
      }}
      onClick={act}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          act()
        } else if (e.key === 'Escape') setScale(1)
      }}
      className="relative h-full w-full overflow-hidden"
      style={{ cursor: scale === DEEP_SCALE ? 'zoom-out' : 'zoom-in' }}
    >
      <div
        className="relative h-full w-full transition-transform duration-150"
        style={{ transform: `scale(${scale})`, transformOrigin: `${at.x}% ${at.y}%` }}
      >
        {children}
        {sharp && src && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            ref={(el) => {
              if (el?.complete && el.naturalWidth > 0) setSharpLoaded(true)
            }}
            src={src}
            alt=""
            aria-hidden="true"
            draggable={false}
            onLoad={() => setSharpLoaded(true)}
            className="absolute inset-0 h-full w-full object-contain"
            style={{ opacity: sharpLoaded ? 1 : 0 }}
          />
        )}
      </div>
      <span className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-2 rounded-full bg-[rgba(20,14,9,0.72)] p-1.5 [@media(hover:hover)]:top-3 [@media(hover:hover)]:right-3 [@media(hover:hover)]:bottom-auto [@media(hover:hover)]:px-3 text-[14px] font-semibold text-[#fffdf7]">
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.500 15.500L21 21M10.500 7.500v6M7.500 10.500h6" />
        </svg>
        <span className="hidden [@media(hover:hover)]:inline">
          {scale > 1 ? `${times(scale)} · bấm để đổi mức` : 'Rê chuột để phóng to'}
        </span>
        <span className="sr-only [@media(hover:hover)]:hidden">Chạm để phóng to</span>
      </span>
      {open && (
        <ZoomViewer alt={alt} onClose={() => setOpen(false)}>
          {src ? (
            <ViewerPhoto src={src} preview={preview} alt={alt} />
          ) : (
            children
          )}
        </ZoomViewer>
      )}
    </div>
  )
}

// Original photo for the full-screen viewer; the small one shows in the same place until it has loaded.
function ViewerPhoto({ src, preview, alt }: { src: string; preview: string | null; alt: string }) {
  const [loaded, setLoaded] = useState(false)
  const same = 'col-start-1 row-start-1 h-auto max-h-full w-full object-contain'
  return (
    <div className="grid w-full">
      {preview && !loaded && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" aria-hidden="true" draggable={false} className={same} />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={(el) => {
          if (el?.complete && el.naturalWidth > 0) setLoaded(true)
        }}
        src={src}
        alt={alt}
        draggable={false}
        onLoad={() => setLoaded(true)}
        className={same}
        style={{ opacity: loaded || !preview ? 1 : 0 }}
      />
    </div>
  )
}

function ZoomViewer({ alt, onClose, children }: { alt: string; onClose: () => void; children: React.ReactNode }) {
  const [view, setView] = useState({ s: 1, x: 0, y: 0 })
  const points = useRef(new Map<number, { x: number; y: number }>())
  const closeRef = useRef<HTMLButtonElement>(null)

  const set = (s: number, x: number, y: number) => {
    const next = Math.min(MAX_SCALE, Math.max(1, s))
    setView(next === 1 ? { s: 1, x: 0, y: 0 } : { s: next, x, y })
  }

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  function move(e: React.PointerEvent) {
    const old = points.current.get(e.pointerId)
    if (!old) return
    const now = { x: e.clientX, y: e.clientY }
    const other = Array.from(points.current.entries()).find(([id]) => id !== e.pointerId)?.[1]
    points.current.set(e.pointerId, now)
    if (other) {
      const before = Math.hypot(old.x - other.x, old.y - other.y)
      const after = Math.hypot(now.x - other.x, now.y - other.y)
      if (before > 0) set((view.s * after) / before, view.x, view.y)
    } else if (view.s > 1) {
      set(view.s, view.x + now.x - old.x, view.y + now.y - old.y)
    }
  }
  const up = (e: React.PointerEvent) => points.current.delete(e.pointerId)

  const round =
    'grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-[rgba(255,253,247,0.45)] bg-transparent text-[22px] text-[#fffdf7]'

  // Portalled to <body>; events are stopped so they do not reach the carousel behind.
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Phóng to ảnh: ${alt}`}
      className="fixed inset-0 z-[120] flex flex-col bg-[#14100c]"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerEnter={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between px-3 py-2 text-[14px] text-[#fffdf7]">
        <span className="tabular-nums">{times(view.s)}</span>
        <button ref={closeRef} type="button" aria-label="Đóng phóng to" onClick={onClose} onKeyDown={(e) => e.key === 'Escape' && onClose()} className={round}>
          <IconClose size={18} />
        </button>
      </div>
      <div
        className="flex min-h-0 flex-1 touch-none items-center overflow-hidden"
        onPointerDown={(e) => {
          e.stopPropagation()
          points.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
        }}
        onPointerMove={(e) => {
          e.stopPropagation()
          move(e)
        }}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerLeave={up}
        onDoubleClick={() => set(view.s > 1 ? 1 : HOVER_SCALE, 0, 0)}
      >
        <div className="flex w-full select-none justify-center" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` }}>
          {children}
        </div>
      </div>
      <div className="flex flex-col items-center gap-2 px-3 pt-2 pb-4">
        <div className="flex gap-3">
          <button type="button" aria-label="Thu nhỏ" onClick={() => set(view.s - 0.5, view.x, view.y)} className={round}>−</button>
          <button type="button" aria-label="Phóng to" onClick={() => set(view.s + 0.5, view.x, view.y)} className={round}>+</button>
        </div>
        <span className="text-[14px] text-[rgba(255,253,247,0.75)]">Chụm hai ngón để phóng to · kéo để xem</span>
      </div>
    </div>,
    document.body
  )
}
