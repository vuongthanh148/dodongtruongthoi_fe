// Canvas helpers for /preview. Everything stays on the device: no upload, no logging.
import { VIEW } from '@/lib/preview-geometry'

export const PHOTO_MAX = 1600

/** The wall photo: a data URL plus its size; `long` is the long side of the original camera frame (it sets the scale). */
export interface WallPhoto {
  src: string
  w: number
  h: number
  long: number
  /** true: already cropped to exactly what the stage shows, so it fills the stage (cover). */
  fit?: boolean
}

/** Same-origin images (/room/..) load as they are; cross-origin ones (Cloudinary sends ACAO *) need CORS or the canvas is tainted. */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, no) => {
    const img = new Image()
    if (/^https?:\/\//i.test(src) && !src.startsWith(window.location.origin)) img.crossOrigin = 'anonymous'
    img.onload = () => ok(img)
    img.onerror = () => no(new Error('image'))
    img.src = src
  })
}

export function corsFor(src: string): 'anonymous' | undefined {
  return typeof window !== 'undefined' && /^https?:\/\//i.test(src) && !src.startsWith(window.location.origin) ? 'anonymous' : undefined
}

/** Reads a photo the customer picked: EXIF orientation respected, downscaled to 1600px, object URL revoked. */
export async function readPhoto(file: File): Promise<WallPhoto> {
  let source: CanvasImageSource & { width: number; height: number }
  let release = () => {}
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    source = bitmap
    release = () => bitmap.close()
  } catch {
    const url = URL.createObjectURL(file)
    try {
      source = await new Promise<HTMLImageElement>((ok, no) => {
        const img = new Image()
        img.onload = () => ok(img)
        img.onerror = () => no(new Error('image'))
        img.src = url
      })
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  try {
    const sw = 'naturalWidth' in source ? (source as HTMLImageElement).naturalWidth : source.width
    const sh = 'naturalHeight' in source ? (source as HTMLImageElement).naturalHeight : source.height
    if (!sw || !sh) throw new Error('image')
    const k = Math.min(1, PHOTO_MAX / Math.max(sw, sh))
    const w = Math.round(sw * k)
    const h = Math.round(sh * k)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    canvas.getContext('2d')?.drawImage(source, 0, 0, w, h)
    return { src: canvas.toDataURL('image/jpeg', 0.88), w, h, long: Math.max(w, h) }
  } finally {
    release()
  }
}

export interface ComposeInput {
  photo: WallPhoto
  /** Stage size in CSS px and the stage scale (stage px per photo px). */
  stageW: number
  stageH: number
  scale: number
  posX: number
  posY: number
  dist: number
  paintingSrc: string
  /** Painting box in cm. */
  boxW: number
  boxH: number
  caption: string
}

/** Photo + painting + shadow + bottom bar, as a JPEG data URL. */
export async function composePhoto(i: ComposeInput): Promise<string> {
  const [wall, art] = await Promise.all([loadImage(i.photo.src), loadImage(i.paintingSrc)])
  const { photo } = i
  const k = photo.long / (VIEW * i.dist * 100)
  const w = i.boxW * k
  const h = i.boxH * k
  const canvas = document.createElement('canvas')
  canvas.width = photo.w
  canvas.height = photo.h
  const g = canvas.getContext('2d')
  if (!g) throw new Error('canvas')
  g.drawImage(wall, 0, 0, photo.w, photo.h)
  g.save()
  g.shadowColor = 'rgba(20,10,5,.55)'
  g.shadowBlur = k * 9
  g.shadowOffsetY = k * 3
  const x = photo.w / 2 + (i.posX * i.stageW - i.stageW / 2) / i.scale
  const y = photo.h / 2 + (i.posY * i.stageH - i.stageH / 2) / i.scale
  g.drawImage(art, x - w / 2, y - h / 2, w, h)
  g.restore()
  const t = Math.round(photo.w * 0.032)
  const bar = Math.round(t * 2.4)
  const css = getComputedStyle(document.body)
  // Resolve the theme token (it may itself be a var() chain) through a throwaway element.
  const probe = document.createElement('span')
  probe.style.background = 'var(--bg-dark, #4c0503)'
  document.body.appendChild(probe)
  const dark = getComputedStyle(probe).backgroundColor
  probe.remove()
  g.fillStyle = dark || '#4c0503'
  g.fillRect(0, photo.h - bar, photo.w, bar)
  g.fillStyle = '#f3dfb4'
  g.font = `600 ${t}px ${css.fontFamily || 'sans-serif'}`
  g.textBaseline = 'middle'
  g.fillText(i.caption, t, photo.h - bar / 2, photo.w - t * 2)
  return canvas.toDataURL('image/jpeg', 0.9)
}
