// Seasonal full-page art for the `tet` and `christmas` themes. Pure data (no React, no imports) so it can be unit tested.
// Every position, size and string comes from the approved design (tet-page.jsx / noel-page.jsx). All sizes are px.
// Ornaments live only in empty zones: page gutters, the banner's reserved right zone, the empty end of the product grid,
// the strip above the footer and the footer watermark. See docs/THEMES.md.

export type SeasonalId = 'tet' | 'christmas'
export type Glyph = 'blossom' | 'holly'

export interface OrnItem {
  src: string
  h: number
  w?: number
  left?: number | string
  right?: number | string
  top?: number
  bottom?: number
}
export interface LightsSpec {
  top: number
  left?: number
  right?: number
  height: number
  seg?: number
}
export interface FootItem {
  src: string
  w: number
  h: number
  left?: string
  right?: string
  bottom?: number
}
export interface SeasonalArt {
  id: SeasonalId
  glyph: Glyph
  dir: string
  /** Clean banner backgrounds behind the CMS banner photo (desktop, mobile). */
  hero: { desktop: string; mobile: string }
  /** Width reserved on the banner's right for the branch (lg, md, sm). The CMS photo stays clear of it. */
  heroReserve: { lg: number; md: number; sm: number }
  heroBranch: { lg: OrnItem; md: OrnItem; sm: OrnItem }
  heroLights?: { lg: LightsSpec; md: LightsSpec }
  /** Side tile "Khắc tên, khắc logo" decor (hidden on phones). */
  sideDecor: string
  /** Page gutter (desktop >= 1424px). side = which gutter; top = px from page top. */
  gutter: Array<{ src: string; h: number; top: number; side: 'left' | 'right' }>
  /** Items anchored to the top of the "Ảnh khách hàng" section instead of a fixed page y. */
  gutterAnchored: Array<{ src: string; h: number; top: number; side: 'left' | 'right' }>
  tile: {
    img: string
    title: string
    sub: string
    cta: string
    ctaSm: string
    extra: { lg: Array<OrnItem | { lights: LightsSpec }>; sm: Array<OrnItem | { lights: LightsSpec }> }
  }
  foot: {
    lg: { h: number; items: FootItem[] }
    sm: { h: number; items: FootItem[] }
  }
  footLights?: { lg: LightsSpec; sm: LightsSpec }
  watermark: string
}

const at = (px: number) => `max(8px, calc((100% - 1280px) / 2 - ${px}px))`
const T = '/themes/v3/tet/'
const C = '/themes/v3/christmas/'

export const SEASONAL: Record<SeasonalId, SeasonalArt> = {
  tet: {
    id: 'tet',
    glyph: 'blossom',
    dir: T,
    hero: { desktop: T + 'hero-d.webp', mobile: T + 'hero-m.webp' },
    heroReserve: { lg: 180, md: 130, sm: 54 },
    heroBranch: {
      lg: { src: T + 'dao-hero.webp', h: 258, right: 0, bottom: -4 },
      md: { src: T + 'dao-hero.webp', h: 188, right: 0, bottom: -4 },
      sm: { src: T + 'dao-hero-m.webp', h: 84, right: -3, top: 62 },
    },
    sideDecor: T + 'li-xi-quat.webp',
    gutter: [
      { src: T + 'den-long.webp', h: 92, top: 44, side: 'left' },
      { src: T + 'den-long.webp', h: 92, top: 44, side: 'right' },
      { src: T + 'cau-doi-trai.webp', h: 200, top: 220, side: 'left' },
      { src: T + 'cau-doi-phai.webp', h: 200, top: 220, side: 'right' },
    ],
    gutterAnchored: [
      { src: T + 'phao-dai.webp', h: 240, top: 0, side: 'left' },
      { src: T + 'phao-dai.webp', h: 240, top: 0, side: 'right' },
    ],
    tile: {
      img: T + 'li-xi-quat.webp',
      title: 'Chúc Mừng Năm Mới',
      sub: 'Xuân Đinh Mùi 2027',
      cta: 'Đặt quà Tết qua Zalo',
      ctaSm: 'Đặt quà Tết',
      extra: {
        lg: [
          { src: T + 'phao-ngan.webp', h: 118, left: 18, top: 0 },
          { src: T + 'phao-ngan.webp', h: 118, right: 18, top: 0 },
        ],
        sm: [
          { src: T + 'phao-ngan.webp', h: 66, left: 7, top: 0 },
          { src: T + 'phao-ngan.webp', h: 66, right: 7, top: 0 },
        ],
      },
    },
    foot: {
      lg: {
        h: 128,
        items: [
          { src: T + 'lan.webp', h: 108, w: 82, left: at(40) },
          { src: T + 'banh-chung.webp', w: 112, h: 96, left: `calc(${at(40)} + 94px)`, bottom: 2 },
          { src: T + 'dao-chan.webp', w: 420, h: 126, right: '0px' },
        ],
      },
      sm: {
        h: 72,
        items: [
          { src: T + 'lan.webp', h: 66, w: 50, left: '8px' },
          { src: T + 'banh-chung.webp', w: 68, h: 58, left: '62px', bottom: 2 },
          { src: T + 'dao-chan-m.webp', w: 210, h: 63, right: '0px' },
        ],
      },
    },
    watermark: T + 'dao-dai-vang.webp',
  },
  christmas: {
    id: 'christmas',
    glyph: 'holly',
    dir: C,
    hero: { desktop: C + 'hero-d.webp', mobile: C + 'hero-m.webp' },
    heroReserve: { lg: 180, md: 136, sm: 54 },
    heroBranch: {
      lg: { src: C + 'thong-hero.webp', h: 160, right: 10, bottom: 8 },
      md: { src: C + 'thong-hero.webp', h: 124, right: 6, bottom: 6 },
      sm: { src: C + 'thong-hero-m.webp', h: 74, right: -2, top: 70 },
    },
    heroLights: {
      lg: { top: 7, left: 7, right: 7, height: 22 },
      md: { top: 6, left: 6, right: 6, height: 18 },
    },
    sideDecor: C + 'qua.webp',
    gutter: [
      { src: C + 'chau-treo.webp', h: 252, top: 44, side: 'left' },
      { src: C + 'chau-treo.webp', h: 196, top: 44, side: 'right' },
    ],
    gutterAnchored: [],
    tile: {
      img: C + 'vong.webp',
      title: 'Giáng Sinh An Lành',
      sub: 'Mùa lễ hội 2026',
      cta: 'Đặt quà Giáng sinh qua Zalo',
      ctaSm: 'Đặt quà Noel',
      extra: {
        lg: [{ lights: { top: 6, left: 6, right: 6, height: 20, seg: 96 } }],
        sm: [{ lights: { top: 4, left: 4, right: 4, height: 14, seg: 64 } }],
      },
    },
    foot: {
      lg: {
        h: 128,
        items: [
          { src: C + 'cay-thong.webp', h: 124, w: 93, left: at(40) },
          { src: C + 'chuong.webp', w: 116, h: 104, left: `calc(${at(40)} + 104px)`, bottom: 4 },
          { src: C + 'thong-chan.webp', w: 156, h: 124, right: at(40) },
        ],
      },
      sm: {
        h: 72,
        items: [
          { src: C + 'cay-thong.webp', h: 66, w: 50, left: '8px' },
          { src: C + 'chuong.webp', w: 62, h: 56, left: '62px', bottom: 4 },
          { src: C + 'thong-chan-m.webp', w: 83, h: 66, right: '8px' },
        ],
      },
    },
    footLights: { lg: { top: 6, height: 16, seg: 120 }, sm: { top: 6, height: 16, seg: 84 } },
    watermark: C + 'thong-vang.webp',
  },
}

export function seasonalFor(theme: string): SeasonalArt | null {
  return theme === 'tet' || theme === 'christmas' ? SEASONAL[theme] : null
}

// Empty cells at the end of a grid of `n` items in `cols` columns (0 when the last row is full).
export function emptyCells(n: number, cols: number): number {
  return (cols - (n % cols)) % cols
}
