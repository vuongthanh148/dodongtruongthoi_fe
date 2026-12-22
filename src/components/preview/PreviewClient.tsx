'use client'

import type { RoomPhoto } from '@/lib/room-photos'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { HOTLINE, SITE_NAME, SITE_URL } from '@/lib/constants'
import { formatPhone } from '@/lib/format'
import { DIST_STEP, FAR, NEAR } from '@/lib/preview-geometry'
import { buildPreviewPath } from '@/lib/preview-query'
import { ROOM_SIZES, metres, paintingBox } from '@/lib/room-fit'
import { readPhoto, type WallPhoto } from './image-utils'
import { CamIcon, PreviewStage, type Pos, type StageHandle } from './PreviewStage'

const QrScreen = dynamic(() => import('./QrScreen').then((m) => m.QrScreen), { ssr: false })

export interface PreviewOption {
  id: string
  /** Name as shown, without the leading "Tranh Đồng". */
  name: string
  /** One per size, in the order of ROOM_SIZES. */
  photos: RoomPhoto[]
}

type Step = 'init' | 'cam' | 'photo' | 'blocked' | 'qr'

const START_POS: Pos = { x: 0.5, y: 0.405 }
const LIVE_DIST = 4
const PHOTO_DIST = 3
const FILE_NAME = 'tranh-dong-tren-tuong.jpg'

const C = {
  bg: 'var(--bg-page, #faeede)',
  card: 'var(--bg-card, #fff6e9)',
  ink: 'var(--text-primary, #2b1a10)',
  soft: 'var(--text-secondary, #5b4535)',
  red: 'var(--accent, #8a1a14)',
  pale: 'var(--accent-subtle, #f3dfd2)',
  dark: 'var(--bg-dark, #4c0503)',
  ctl: 'var(--border-control, #a08a70)',
  onRed: 'var(--on-accent, #fffdf7)',
}

const btn = (solid: boolean): CSSProperties => ({
  boxSizing: 'border-box',
  minHeight: 48,
  padding: '0 12px',
  borderRadius: 8,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 10,
  fontFamily: 'inherit',
  fontSize: 17,
  fontWeight: 600,
  cursor: 'pointer',
  textDecoration: 'none',
  border: `1px solid ${C.red}`,
  background: solid ? C.red : 'transparent',
  color: solid ? C.onRed : C.red,
})

const CSS = `
.pv :focus-visible{outline:3px solid #d6ae63;outline-offset:2px}
.pv-pick:focus-within{outline:3px solid #d6ae63;outline-offset:2px}
.pv-pick input:focus-visible{outline:none}
`

function Pick({ solid, capture, onFile, children, label }: { solid?: boolean; capture?: boolean; onFile: (f: File) => void; children: ReactNode; label: string }) {
  return (
    <label className="pv-pick" style={{ ...btn(Boolean(solid)), position: 'relative' }}>
      {children}
      <input
        type="file"
        accept="image/*"
        {...(capture ? { capture: 'environment' as const } : {})}
        aria-label={label}
        onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (f) onFile(f)
        }}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
      />
    </label>
  )
}

// True when "back" stays on this site: the page was loaded from one of our pages, or reached by client-side navigation
// (then the document was loaded under another address and document.referrer says nothing about it).
function cameFromSite(): boolean {
  if (window.history.length < 2) return false
  if (document.referrer.startsWith(window.location.origin)) return true
  const loaded = performance.getEntriesByType('navigation')[0]?.name
  return loaded !== undefined && new URL(loaded).pathname !== window.location.pathname
}

function stopStream(s: MediaStream | null) {
  s?.getTracks().forEach((t) => t.stop())
}

export function PreviewClient({ options, initialId, initialSize }: { options: PreviewOption[]; initialId: string; initialSize: number }) {
  const router = useRouter()
  const [id, setId] = useState(initialId)
  const [sizeIndex, setSizeIndex] = useState(initialSize)
  const [step, setStep] = useState<Step>('init')
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [photo, setPhoto] = useState<WallPhoto | null>(null)
  const [dist, setDist] = useState(LIVE_DIST)
  const [pos, setPos] = useState<Pos>(START_POS)
  const [err, setErr] = useState('')
  const [out, setOut] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const stage = useRef<StageHandle>(null)
  const live = useRef<MediaStream | null>(null)
  // Bumped on every open, close and unmount: a permission prompt that answers late sees a stale ticket and stops its stream.
  const ticket = useRef(0)
  const saveBtn = useRef<HTMLButtonElement>(null)

  const current = options.find((o) => o.id === id) ?? options[0]
  const size = ROOM_SIZES[sizeIndex]
  const box = paintingBox(sizeIndex, current.photos[sizeIndex].ratio)

  const stop = useCallback(() => {
    stopStream(live.current)
    live.current = null
    setStream(null)
  }, [])

  const open = useCallback(async () => {
    const mine = ++ticket.current
    setErr('')
    setBusy(true)
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('none')
      const m = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } } })
      if (mine !== ticket.current) {
        stopStream(m)
        return
      }
      // Allowed while the tab is in the background: never leave the camera on behind the customer's back.
      if (document.visibilityState === 'hidden') {
        stopStream(m)
        setErr('Camera đã tắt.')
        setStep('blocked')
        return
      }
      stopStream(live.current)
      live.current = m
      const t = m.getVideoTracks()[0]
      if (t)
        t.onended = () => {
          if (live.current !== m) return
          stop()
          setErr('Camera đã tắt.')
          setStep('blocked')
        }
      setStream(m)
      setDist(LIVE_DIST)
      setPos(START_POS)
      setStep('cam')
    } catch {
      if (mine !== ticket.current) return
      setErr('Không mở được camera.')
      setStep('blocked')
    } finally {
      if (mine === ticket.current) setBusy(false)
    }
  }, [stop])

  // Choose the screen after mount (device capability, not layout): a desktop gets the QR code and no camera prompt.
  useEffect(() => {
    const desktop = !window.matchMedia('(pointer: coarse)').matches && window.innerWidth >= 1024
    if (desktop) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStep('qr')
      return
    }
    void open()
    return () => {
      // eslint-disable-next-line react-hooks/exhaustive-deps -- a counter, not a DOM node
      ticket.current++
      stopStream(live.current)
      live.current = null
    }
  }, [open])

  // Camera off whenever the page is hidden or leaves.
  useEffect(() => {
    const off = () => {
      if (!live.current) return
      ticket.current++
      stop()
      setErr('Camera đã tắt.')
      setStep('blocked')
    }
    const onVis = () => {
      if (document.visibilityState === 'hidden') off()
    }
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('pagehide', off)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pagehide', off)
    }
  }, [stop])

  // Keep the address in step with the painting and size, so a reload or a shared link shows the same thing.
  useEffect(() => {
    window.history.replaceState(window.history.state, '', buildPreviewPath(id, sizeIndex))
  }, [id, sizeIndex])

  const close = () => {
    ticket.current++
    stop()
    if (cameFromSite()) router.back()
    else router.push(`/products/${current.id}`)
  }

  const onFile = async (f: File) => {
    try {
      const p = await readPhoto(f)
      ticket.current++
      stop()
      setErr('')
      setPhoto(p)
      setDist(PHOTO_DIST)
      setPos(START_POS)
      setStep('photo')
    } catch {
      setErr('Không mở được ảnh này. Chọn ảnh khác.')
    }
  }
  const snap = async () => {
    try {
      const p = await stage.current?.grab()
      if (!p) return
      ticket.current++
      stop()
      setPhoto(p)
      setStep('photo')
    } catch {
      setErr('Chưa chụp được. Thử lại.')
    }
  }
  const save = async () => {
    setBusy(true)
    setErr('')
    try {
      const caption = `${current.name} ${size.label} cm · dodong.store · ${formatPhone(HOTLINE)}`
      const url = await stage.current?.make(caption)
      if (url) setOut(url)
    } catch {
      setErr('Chưa tạo được ảnh. Thử lại.')
    }
    setBusy(false)
  }
  const share = async () => {
    if (!out) return
    try {
      const file = new File([await (await fetch(out)).blob()], FILE_NAME, { type: 'image/jpeg' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] })
        return
      }
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return
    }
    const a = document.createElement('a')
    a.href = out
    a.download = FILE_NAME
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  const viewing = step === 'cam' || step === 'photo'
  const isLive = step === 'cam'
  const alertBox = err && (
    <div role="alert" style={{ padding: '12px 16px', borderRadius: 8, background: C.pale, color: C.red, fontSize: 16, fontWeight: 600 }}>
      {err}
    </div>
  )

  const onSizeKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const n = (i + d + ROOM_SIZES.length) % ROOM_SIZES.length
    setSizeIndex(n)
    ;(e.currentTarget.parentElement?.children[n] as HTMLElement | undefined)?.focus()
  }

  const end: CSSProperties = { fontSize: 16, color: C.soft }
  const controls = (
    <>
      <div role="radiogroup" aria-label="Kích thước tranh" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', borderRadius: 8, overflow: 'hidden', border: `1px solid ${C.ctl}`, background: C.card }}>
        {ROOM_SIZES.map((z, i) => (
          <button
            key={z.code}
            type="button"
            role="radio"
            aria-checked={i === sizeIndex}
            tabIndex={i === sizeIndex ? 0 : -1}
            onClick={() => setSizeIndex(i)}
            onKeyDown={(e) => onSizeKey(e, i)}
            style={{ minHeight: 44, padding: 0, border: 'none', borderLeft: i ? `1px solid ${C.ctl}` : 'none', fontFamily: 'inherit', fontSize: 16, fontWeight: 600, cursor: 'pointer', color: i === sizeIndex ? C.onRed : C.ink, background: i === sizeIndex ? C.red : 'transparent' }}
          >
            {z.label}
          </button>
        ))}
      </div>
      <div>
        <div style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0,1fr) auto', alignItems: 'center', gap: 12 }}>
          <span style={end}>Gần</span>
          <input type="range" aria-label="Khoảng cách tới tường" aria-valuetext={metres(dist)} min={NEAR} max={FAR} step={DIST_STEP} value={dist} onChange={(e) => setDist(+e.target.value)} className="dd-range" />
          <span style={end}>Xa</span>
        </div>
        <div aria-live="polite" style={{ textAlign: 'center', fontSize: 16, lineHeight: '22px', color: C.ink }}>
          Cách tường <b>{metres(dist)}</b>
        </div>
      </div>
      {alertBox}
      {!isLive && (
        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr', gap: 8 }}>
          <button type="button" aria-label="Chụp lại" onClick={() => void open()} style={{ ...btn(false), width: 48, padding: 0 }}>
            <CamIcon />
          </button>
          <button ref={saveBtn} type="button" onClick={() => void save()} aria-busy={busy} style={btn(false)}>
            Lưu ảnh
          </button>
          <Link href={`/products/${current.id}?size=${size.param}`} style={btn(true)}>
            Mua tranh
          </Link>
        </div>
      )}
    </>
  )

  let body: ReactNode
  if (viewing) {
    body = (
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <PreviewStage
          key={isLive ? 'live' : 'photo'}
          ref={stage}
          stream={isLive ? stream : null}
          photo={photo}
          paintingSrc={current.photos[sizeIndex].src}
          paintingAlt={`Tranh ${current.name} ${size.label} cm`}
          boxW={box.w}
          boxH={box.h}
          dist={dist}
          setDist={setDist}
          pos={pos}
          setPos={setPos}
          onSnap={isLive ? () => void snap() : undefined}
        />
        <div className="mx-auto box-border grid w-full max-w-[600px] shrink-0 content-center gap-2 px-4 pt-3 lg:mx-0 lg:w-[440px] lg:max-w-[440px] lg:p-8" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
          {controls}
        </div>
      </div>
    )
  } else if (step === 'blocked') {
    body = (
      <div style={{ flex: 1, display: 'grid', alignContent: 'center', gap: 16, padding: '32px 16px', width: '100%', maxWidth: 480, margin: '0 auto', boxSizing: 'border-box' }}>
        <h1 style={{ margin: 0, textAlign: 'center', fontFamily: 'var(--font-heading)', fontSize: 22, lineHeight: '30px', fontWeight: 700, color: C.ink }}>{err || 'Không mở được camera'}</h1>
        <p style={{ margin: 0, textAlign: 'center', fontSize: 18, lineHeight: '28px', color: C.soft }}>Chụp một tấm ảnh tường, tranh vẫn hiện như thường.</p>
        <Pick solid capture onFile={(f) => void onFile(f)} label="Chụp ảnh tường">
          <CamIcon />
          Chụp ảnh tường
        </Pick>
        <Pick onFile={(f) => void onFile(f)} label="Chọn ảnh có sẵn">
          Chọn ảnh có sẵn
        </Pick>
        <button type="button" onClick={() => void open()} style={{ minHeight: 48, border: 'none', background: 'none', color: C.red, fontFamily: 'inherit', fontSize: 18, fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}>
          Thử lại camera
        </button>
      </div>
    )
  } else if (step === 'qr') {
    body = <QrScreen url={`${SITE_URL}${buildPreviewPath(id, sizeIndex)}`} />
  } else {
    // Neutral first frame (same on server and client) while the screen is chosen or the permission prompt is open.
    body = <div style={{ flex: 1, background: '#1d120b' }} />
  }

  return (
    <div
      className="pv"
      style={{ position: 'relative', height: '100dvh', minHeight: 0, display: 'flex', flexDirection: 'column', background: C.bg, color: C.ink, fontFamily: 'var(--font-body)', paddingLeft: 'env(safe-area-inset-left)', paddingRight: 'env(safe-area-inset-right)', boxSizing: 'border-box', overflow: 'hidden' }}
    >
      <style>{CSS}</style>
      <div inert={out !== null} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <div style={{ background: C.dark, color: '#fbeed3', paddingTop: 'env(safe-area-inset-top)', margin: '0 calc(-1 * env(safe-area-inset-left)) 0 calc(-1 * env(safe-area-inset-right))', paddingLeft: 'env(safe-area-inset-left)', paddingRight: 'env(safe-area-inset-right)' }}>
          <header style={{ height: 56, display: 'grid', gridTemplateColumns: '56px 1fr 56px', alignItems: 'center' }}>
            <span style={{ display: 'grid', placeItems: 'center' }}>
              {isLive && <i role="img" aria-label="Camera đang mở" style={{ width: 12, height: 12, borderRadius: '50%', background: '#ff5a4d' }} />}
            </span>
            {viewing ? (
              <span style={{ position: 'relative', justifySelf: 'center', maxWidth: '100%' }}>
                <select
                  aria-label="Mẫu tranh"
                  value={current.id}
                  onChange={(e) => setId(e.target.value)}
                  style={{ WebkitAppearance: 'none', appearance: 'none', height: 44, maxWidth: '100%', padding: '0 36px 0 14px', borderRadius: 8, border: '1px solid rgba(251,238,211,.5)', background: 'transparent', color: '#fbeed3', fontFamily: 'inherit', fontSize: 17, fontWeight: 600, cursor: 'pointer' }}
                >
                  {options.map((o) => (
                    <option key={o.id} value={o.id} style={{ color: '#2b1a10', background: '#fff6e9' }}>
                      {o.name}
                    </option>
                  ))}
                </select>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" style={{ position: 'absolute', right: 12, top: 14, pointerEvents: 'none' }}>
                  <path d="M4 7l6 6 6-6" fill="none" stroke="#fbeed3" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            ) : (
              <span style={{ textAlign: 'center', fontFamily: 'var(--font-heading)', fontSize: 17, fontWeight: 600 }}>{SITE_NAME}</span>
            )}
            <button type="button" aria-label="Đóng" onClick={close} style={{ width: 56, height: 56, border: 'none', background: 'none', color: 'inherit', fontSize: 28, cursor: 'pointer' }}>
              ×
            </button>
          </header>
        </div>
        {body}
      </div>
      {out && <ResultDialog src={out} onClose={() => setOut(null)} onShare={() => void share()} returnTo={saveBtn} />}
    </div>
  )
}

function ResultDialog({ src, onClose, onShare, returnTo }: { src: string; onClose: () => void; onShare: () => void; returnTo: React.RefObject<HTMLButtonElement | null> }) {
  const closeBtn = useRef<HTMLButtonElement>(null)
  const shareBtn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const back = returnTo.current
    closeBtn.current?.focus()
    return () => back?.focus()
  }, [returnTo])
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onClose()
    } else if (e.key === 'Tab') {
      // Two buttons: keep Tab inside the dialog.
      const first = closeBtn.current
      const last = shareBtn.current
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last?.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first?.focus()
      }
    }
  }
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ảnh đã tạo"
      onKeyDown={onKey}
      style={{ position: 'absolute', inset: 0, zIndex: 10, background: 'rgba(20,10,5,.95)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 16 }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="Tranh trên tường nhà" style={{ maxWidth: '100%', maxHeight: '64dvh', borderRadius: 8 }} />
      <div style={{ color: '#fffdf7', fontSize: 18, textAlign: 'center' }}>Nhấn giữ ảnh để lưu</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, width: '100%', maxWidth: 420 }}>
        <button ref={closeBtn} type="button" onClick={onClose} style={{ ...btn(false), borderColor: '#fbeed3', color: '#fbeed3' }}>
          Đóng
        </button>
        <button ref={shareBtn} type="button" onClick={onShare} style={btn(true)}>
          Gửi ảnh
        </button>
      </div>
    </div>
  )
}
