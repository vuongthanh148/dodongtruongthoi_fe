// Theme system: pure logic (only imports ./features.ts, with the .ts extension, so `node --test` can run it directly).
// Resolution order: lock (Christmas switch) > CMS override (settings key active_theme) > schedule (theme_config.schedule) > FALLBACK_THEME.

import { SHOW_ENGRAVE } from './features.ts'

export const THEME_IDS = ['default', 'tet', 'christmas', 'dong-dem'] as const
export type ThemeId = (typeof THEME_IDS)[number]
export type ThemeMode = ThemeId | 'auto'
export type EffectType = 'none' | 'petals' | 'snow' | 'embers'

export interface ThemeColors {
  primary: string
  accent: string
  background: string
  surface: string
  text: string
  // Dense-home (v2) colours. Kept on a CMS round-trip: the backend requires dark and darkWarm.
  dark?: string
  darkWarm?: string
  inlay?: string
}
export interface ThemeBanner {
  active: boolean
  image: string
  imageMobile?: string
  title: string
  subtitle: string
  ctaLabel: string
  ctaLink: string
}
export interface ThemeEffect {
  type: EffectType
  enabled: boolean
  intensity: number
}
export interface ThemeEntry {
  colors: ThemeColors
  banner: ThemeBanner
  effect: ThemeEffect
  /** Decorative slots (side1, hang, footL, footR) -> image path. Kept on a CMS round-trip. */
  art?: Record<string, string>
  sheen?: boolean
}
export interface ScheduleWindow {
  start: string
  end: string
}
export interface ThemeConfig {
  version: number
  schedule: {
    enabled: boolean
    windows: { christmas: ScheduleWindow; tet: ScheduleWindow }
  }
  themes: Record<ThemeId, ThemeEntry>
}

export const THEME_LABELS: Record<ThemeId, string> = {
  default: 'Mặc định',
  tet: 'Tết',
  christmas: 'Giáng sinh',
  'dong-dem': 'Đồng đêm',
}

export const SCHEDULE_TIMEZONE = 'Asia/Ho_Chi_Minh'

// Theme served when nothing else applies (no CMS override, outside every schedule window, schedule off or API down).
// Tết 2027 season: `tet`. Change to 'default' after the season.
export const FALLBACK_THEME: ThemeId = 'tet'

// Christmas switch. true = enabled: CMS "Giáng sinh" and "auto" in the Christmas window serve `christmas`.
// To lock again set it to false and leave NEXT_PUBLIC_ENABLE_CHRISTMAS unset: visitors then get `tet` instead
// (a tab-only `?theme=christmas` preview still works: it is client-side).
export const SEASONAL_CHRISTMAS_CONSTANT = true
export const SEASONAL_CHRISTMAS_ENABLED: boolean =
  SEASONAL_CHRISTMAS_CONSTANT || (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_ENABLE_CHRISTMAS === '1')

// Seeded defaults. Same values as BE migration 034; used when the API is unreachable or a field is missing.
export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  "version": 2,
  "schedule": {
    "enabled": true,
    "windows": {
      "christmas": {
        "start": "2026-12-15",
        "end": "2026-12-26"
      },
      "tet": {
        "start": "2027-01-08",
        "end": "2027-02-20"
      }
    }
  },
  "themes": {
    "default": {
      "colors": {
        "primary": "#8b1e1e",
        "accent": "#c9a961",
        "background": "#f4ede0",
        "surface": "#fffdf7",
        "text": "#2a1f1a",
        "dark": "#2a1f1a",
        "darkWarm": "#1e140a"
      },
      "banner": {
        "active": false,
        "image": "https://res.cloudinary.com/dodongtruongthoi/image/upload/v1797127623/library/vrczgvkbyheo0z7gg2sw.jpg",
        "title": "Tranh đồng Đại Bái",
        "subtitle": "Chạm tay, bảo hành nền đồng trọn đời.",
        "ctaLabel": "Xem tranh đồng",
        "ctaLink": "/products"
      },
      "effect": {
        "type": "none",
        "enabled": false,
        "intensity": 0
      }
    },
    "tet": {
      "colors": {
        "primary": "#8a1a12",
        "accent": "#d6ae63",
        "background": "#faeede",
        "surface": "#fdf4e6",
        "text": "#2a1f1a",
        "dark": "#4c0503",
        "darkWarm": "#6d0b08",
        "inlay": "#d6ae63"
      },
      "banner": {
        "active": true,
        "image": "https://res.cloudinary.com/dodongtruongthoi/image/upload/v1797127623/library/vrczgvkbyheo0z7gg2sw.jpg",
        "title": "Tranh đồng đón Tết",
        "subtitle": "Cội Nguồn Quê Hương, món quà đồng chạm tay cho gian nhà ngày xuân.",
        "ctaLabel": "Xem tranh đồng",
        "ctaLink": "/products"
      },
      "effect": {
        "type": "petals",
        "enabled": true,
        "intensity": 50
      }
    },
    "christmas": {
      "colors": {
        "primary": "#831c20",
        "accent": "#cfaa5e",
        "background": "#faeede",
        "surface": "#fdf4e6",
        "text": "#2a1f1a",
        "dark": "#0a1f15",
        "darkWarm": "#0d241a",
        "inlay": "#cfaa5e"
      },
      "banner": {
        "active": true,
        "image": "https://res.cloudinary.com/dodongtruongthoi/image/upload/v1797127623/library/vrczgvkbyheo0z7gg2sw.jpg",
        "title": "Quà Giáng sinh bằng đồng",
        "subtitle": SHOW_ENGRAVE ? "Tranh đồng chạm tay, có thể khắc tên, khắc logo theo yêu cầu." : "Tranh đồng chạm tay.",
        "ctaLabel": "Xem tranh đồng",
        "ctaLink": "/products"
      },
      "effect": {
        "type": "snow",
        "enabled": true,
        "intensity": 50
      }
    },
    "dong-dem": {
      "colors": {
        "primary": "#d89a5b",
        "accent": "#e8c07a",
        "background": "#15100b",
        "surface": "#211912",
        "text": "#f1e6d2",
        "dark": "#0e0a07",
        "darkWarm": "#2a1d10"
      },
      "banner": {
        "active": true,
        "image": "https://res.cloudinary.com/dodongtruongthoi/image/upload/v1797127623/library/vrczgvkbyheo0z7gg2sw.jpg",
        "title": "Đồng lên màu trong đêm",
        "subtitle": "Tranh đồng Đại Bái chạm tay, tấm nền đồng bảo hành trọn đời.",
        "ctaLabel": "Xem tranh đồng",
        "ctaLink": "/products"
      },
      "effect": {
        "type": "embers",
        "enabled": true,
        "intensity": 40
      }
    }
  }
}

export function isThemeId(v: unknown): v is ThemeId {
  return typeof v === 'string' && (THEME_IDS as readonly string[]).includes(v)
}

export function isThemeMode(v: unknown): v is ThemeMode {
  return v === 'auto' || isThemeId(v)
}

const HEX = /^#[0-9a-fA-F]{6}$/
const EFFECTS: readonly string[] = ['none', 'petals', 'snow', 'embers']
const DATE = /^\d{4}-\d{2}-\d{2}$/

function str(v: unknown, fallback: string, max = 400): string {
  return typeof v === 'string' && v.length <= max ? v : fallback
}

// Banner copy: a blank CMS value (empty title) falls back to the repo's own default copy for that theme.
function text(v: unknown, fallback: string, max = 400): string {
  return typeof v === 'string' && v.trim() !== '' && v.length <= max ? v : fallback
}

function safeLink(v: string): boolean {
  return (v.startsWith('/') && !v.startsWith('//')) || v.startsWith('https://') || v.startsWith('http://')
}

// v2 fields the CMS must send back unchanged. A stored value that is valid wins; otherwise the default's.
function optColors(c: Record<string, unknown>, d: ThemeColors): Partial<ThemeColors> {
  const out: Partial<ThemeColors> = {}
  for (const k of ['dark', 'darkWarm'] as const) {
    const v = c[k]
    const val = typeof v === 'string' && HEX.test(v) ? v : d[k]
    if (val !== undefined) out[k] = val
  }
  // inlay may legitimately be empty ("none").
  const inlay = c.inlay
  if (typeof inlay === 'string' && (inlay === '' || HEX.test(inlay))) out.inlay = inlay
  else if (d.inlay !== undefined) out.inlay = d.inlay
  return out
}

function safePath(v: unknown): v is string {
  return typeof v === 'string' && v.length <= 600 && (v.startsWith('https://') || (v.startsWith('/') && !v.startsWith('//')))
}

function optImageMobile(v: unknown, d: string | undefined): { imageMobile?: string } {
  if (v === '' ) return { imageMobile: '' }
  if (safePath(v)) return { imageMobile: v }
  return d !== undefined ? { imageMobile: d } : {}
}

const ART_SLOTS: readonly string[] = ['side1', 'hang', 'footL', 'footR']

function optArt(v: unknown, d: Record<string, string> | undefined): { art?: Record<string, string> } {
  if (v && typeof v === 'object') {
    const out: Record<string, string> = {}
    for (const [k, u] of Object.entries(v as Record<string, unknown>)) if (ART_SLOTS.includes(k) && safePath(u)) out[k] = u
    return { art: out }
  }
  return d ? { art: d } : {}
}

function mergeEntry(raw: unknown, d: ThemeEntry): ThemeEntry {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, Record<string, unknown> | undefined>
  const c = r.colors ?? {}
  const b = r.banner ?? {}
  const e = r.effect ?? {}
  const color = (k: 'primary' | 'accent' | 'background' | 'surface' | 'text') => (typeof c[k] === 'string' && HEX.test(c[k] as string) ? (c[k] as string) : d.colors[k])
  const link = str(b.ctaLink, d.banner.ctaLink, 300)
  const image = str(b.image, d.banner.image, 600)
  const intensity = typeof e.intensity === 'number' && e.intensity >= 0 && e.intensity <= 100 ? Math.round(e.intensity) : d.effect.intensity
  return {
    colors: {
      primary: color('primary'),
      accent: color('accent'),
      background: color('background'),
      surface: color('surface'),
      text: color('text'),
      ...optColors(c, d.colors),
    },
    banner: {
      active: typeof b.active === 'boolean' ? b.active : d.banner.active,
      ...optImageMobile(b.imageMobile, d.banner.imageMobile),
      image: image.startsWith('https://') || (image.startsWith('/') && !image.startsWith('//')) ? image : d.banner.image,
      title: text(b.title, d.banner.title, 120),
      subtitle: text(b.subtitle, d.banner.subtitle, 300),
      ctaLabel: text(b.ctaLabel, d.banner.ctaLabel, 40),
      ctaLink: safeLink(link) ? link : d.banner.ctaLink,
    },
    effect: {
      type: typeof e.type === 'string' && EFFECTS.includes(e.type) ? (e.type as EffectType) : d.effect.type,
      enabled: typeof e.enabled === 'boolean' ? e.enabled : d.effect.enabled,
      intensity,
    },
    ...optArt(r.art, d.art),
    ...(typeof r.sheen === 'boolean' ? { sheen: r.sheen } : d.sheen !== undefined ? { sheen: d.sheen } : {}),
  }
}

function mergeWindow(raw: unknown, d: ScheduleWindow): ScheduleWindow {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const ok = typeof r.start === 'string' && typeof r.end === 'string' && DATE.test(r.start) && DATE.test(r.end) && r.end >= r.start
  return ok ? { start: r.start as string, end: r.end as string } : d
}

// Tolerant: any field that is missing or invalid falls back to the seeded default, so a bad CMS value never breaks the site.
export function parseThemeConfig(raw: unknown): ThemeConfig {
  let obj: unknown = raw
  if (typeof raw === 'string') {
    try {
      obj = JSON.parse(raw)
    } catch {
      return DEFAULT_THEME_CONFIG
    }
  }
  if (!obj || typeof obj !== 'object') return DEFAULT_THEME_CONFIG
  const o = obj as { schedule?: { enabled?: unknown; windows?: Record<string, unknown> }; themes?: Record<string, unknown> }
  const d = DEFAULT_THEME_CONFIG
  const themes = {} as Record<ThemeId, ThemeEntry>
  for (const id of THEME_IDS) themes[id] = mergeEntry(o.themes?.[id], d.themes[id])
  return {
    version: 2,
    schedule: {
      enabled: typeof o.schedule?.enabled === 'boolean' ? o.schedule.enabled : d.schedule.enabled,
      windows: {
        christmas: mergeWindow(o.schedule?.windows?.christmas, d.schedule.windows.christmas),
        tet: mergeWindow(o.schedule?.windows?.tet, d.schedule.windows.tet),
      },
    },
    themes,
  }
}

// YYYY-MM-DD for the given instant in Asia/Ho_Chi_Minh (UTC+7, no DST).
export function todayInVietnam(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SCHEDULE_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

function lockChristmas(id: ThemeId, christmasEnabled: boolean): ThemeId {
  return id === 'christmas' && !christmasEnabled ? 'tet' : id
}

// Schedule only: the theme whose window contains `today`, else FALLBACK_THEME (also when the schedule is off).
export function scheduledTheme(config: ThemeConfig, today: string, christmasEnabled: boolean = SEASONAL_CHRISTMAS_ENABLED): ThemeId {
  if (!config.schedule.enabled) return FALLBACK_THEME
  const w = config.schedule.windows
  // Christmas is checked first; the windows never overlap in the seeded config.
  if (today >= w.christmas.start && today <= w.christmas.end) return lockChristmas('christmas', christmasEnabled)
  if (today >= w.tet.start && today <= w.tet.end) return 'tet'
  return FALLBACK_THEME
}

// lock > CMS override > schedule > fallback.
export function resolveTheme(mode: unknown, config: ThemeConfig, today: string, christmasEnabled: boolean = SEASONAL_CHRISTMAS_ENABLED): ThemeId {
  if (isThemeId(mode)) return lockChristmas(mode, christmasEnabled)
  return scheduledTheme(config, today, christmasEnabled)
}

// ---- colour helpers (used for CSS generation and the CMS contrast warning) ----

function channel(hex: string, i: number): number {
  return parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255
}

export function luminance(hex: string): number {
  const f = (v: number) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))
  return 0.2126 * f(channel(hex, 0)) + 0.7152 * f(channel(hex, 1)) + 0.0722 * f(channel(hex, 2))
}

export function contrastRatio(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la]
  return (hi + 0.05) / (lo + 0.05)
}

// Text colour for a filled button: whichever of near-black and white reads better on it.
export function onColor(bg: string): string {
  return contrastRatio('#1a1109', bg) >= contrastRatio('#ffffff', bg) ? '#1a1109' : '#ffffff'
}

export interface ContrastWarning {
  pair: string
  ratio: number
  min: number
}

// Pairs the storefront actually puts together. Below 4.5:1 body text is hard to read (3:1 for large UI text).
export function contrastWarnings(c: ThemeColors): ContrastWarning[] {
  const onPrimary = onColor(c.primary)
  const pairs: Array<[string, string, string, number]> = [
    ['Chữ trên nền trang', c.text, c.background, 4.5],
    ['Chữ trên thẻ (surface)', c.text, c.surface, 4.5],
    ['Màu chính làm chữ/liên kết trên nền', c.primary, c.background, 3],
    ['Chữ trên nút màu chính', onPrimary, c.primary, 4.5],
  ]
  const out: ContrastWarning[] = []
  for (const [pair, fg, bg, min] of pairs) {
    const ratio = contrastRatio(fg, bg)
    if (ratio < min) out.push({ pair, ratio: Math.round(ratio * 10) / 10, min })
  }
  return out
}

// CSS custom properties for one theme, derived from its five CMS colours.
export function themeVars(c: ThemeColors): string {
  const dark = luminance(c.background) < 0.25
  const onAccent = onColor(c.primary)
  const mix = (a: string, p: number, b: string) => `color-mix(in srgb, ${a} ${p}%, ${b})`
  const v: Record<string, string> = {
    '--accent': c.primary,
    '--accent-hover': mix(c.primary, 78, dark ? '#ffffff' : '#000000'),
    '--accent-subtle': mix(c.primary, 12, 'transparent'),
    '--border-accent': c.primary,
    '--on-accent': onAccent,
    '--gold': c.accent,
    '--gold-muted': mix(c.accent, 80, c.background),
    '--gold-subtle': mix(c.accent, 14, 'transparent'),
    '--bg-page': c.background,
    '--bg-card': c.surface,
    '--bg-surface': c.surface,
    '--bg-surface-alt': mix(c.text, 6, c.background),
    '--bg-surface-sunk': mix(c.text, 12, c.background),
    '--text-primary': c.text,
    '--text-secondary': mix(c.text, 82, c.background),
    '--text-muted': mix(c.text, 72, c.background),
    '--border-control': mix(c.text, 58, c.background),
    '--text-muted-strong': mix(c.text, 72, c.background),
    '--border': mix(c.text, 16, 'transparent'),
    '--border-soft': mix(c.text, 9, 'transparent'),
    '--border-gold': mix(c.accent, 30, 'transparent'),
    '--bronze': c.accent,
    '--bronze-muted': mix(c.accent, 80, c.background),
    '--bg-dark': dark ? mix(c.background, 55, '#000000') : '#2a1f1a',
    '--bg-dark-warm': dark ? mix(c.background, 70, '#000000') : '#1e140a',
    '--text-on-dark': dark ? c.text : '#f4ede0',
    '--text-on-dark-muted': dark ? mix(c.text, 74, 'transparent') : 'rgba(244, 237, 224, 0.72)',
    '--text-on-dark-subtle': dark ? mix(c.text, 60, 'transparent') : 'rgba(244, 237, 224, 0.55)',
    '--border-on-dark': dark ? mix(c.text, 16, 'transparent') : 'rgba(244, 237, 224, 0.15)',
  }
  return Object.entries(v)
    .map(([k, val]) => `${k}:${val}`)
    .join(';')
}

// ---- seasonal (tet, christmas) extras: tokens from the approved full-page design -------------------------------------
const svgUrl = (w: number, h: number, body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`)}")`

function flake(x: number, y: number, r: number): string {
  const lines = [0, 60, 120].map((a) => `<line x1='${-r}' y1='0' x2='${r}' y2='0' transform='rotate(${a})'/>`).join('')
  const tips = [0, 60, 120, 180, 240, 300]
    .map((a) => `<path d='M${r * 0.55} ${-r * 0.22}L${r * 0.75} 0L${r * 0.55} ${r * 0.22}' transform='rotate(${a})'/>`)
    .join('')
  return `<g transform='translate(${x} ${y})'>${lines}${tips}</g>`
}

const TET_CLOUD_BAR =
  "<g fill='none' stroke='#d6ae63' stroke-opacity='.1' stroke-width='1.1' stroke-linecap='round'><path d='M6 30c0-5 4-8 9-6 1-6 9-8 13-3 4-4 12-2 12 4 5 0 8 3 7 7H6zM20 30c0-2 2-4 4-2'/><path d='M66 12c0-5 4-8 9-6 1-6 9-8 13-3 4-4 12-2 12 4 5 0 8 3 7 7H66zM80 12c0-2 2-4 4-2'/></g>"
const TET_CLOUD_GUTTER =
  "<g fill='none' stroke='#b0863e' stroke-opacity='.22' stroke-width='1.1' stroke-linecap='round'><path d='M22 30c0-5 4-8 9-6 1-6 9-8 13-3 4-4 12-2 12 4 5 0 8 3 7 7H22zM36 30c0-2 2-4 4-2'/><path d='M30 78c0-4 3-6 7-5 1-4 7-6 10-2 3-3 9-1 9 3 4 0 6 2 5 5H30z'/></g>"

export function seasonalVars(id: ThemeId, c: ThemeColors): Record<string, string> {
  if (id !== 'tet' && id !== 'christmas') return {}
  const out: Record<string, string> = {}
  if (c.dark) out['--bg-dark'] = c.dark
  if (c.darkWarm) out['--bg-dark-warm'] = c.darkWarm
  if (c.inlay) out['--inlay'] = `color-mix(in srgb, ${c.inlay} ${id === 'tet' ? 45 : 40}%, transparent)`
  out['--nav-rule'] = 'var(--border-gold)'
  if (id === 'tet') {
    Object.assign(out, {
      '--bg-surface-alt': '#f3e2c8',
      '--bg-surface-sunk': '#ecd6b4',
      '--bronze': '#7a5425',
      '--border': 'rgba(110,30,16,0.15)',
      '--border-gold': 'rgba(176,134,62,0.42)',
      '--text-on-dark-muted': 'rgba(251,236,208,0.8)',
      '--on-accent': '#fbf0d8',
      '--on-gold': '#3a0604',
      '--surface-sheen': 'linear-gradient(135deg, rgba(255,200,150,0.08) 0%, rgba(255,200,150,0) 36%, rgba(0,0,0,0) 64%, rgba(0,0,0,0.22) 100%)',
      '--bar-pattern': svgUrl(120, 48, TET_CLOUD_BAR),
      '--gutter-pattern': svgUrl(96, 96, TET_CLOUD_GUTTER),
      '--page-wash': 'radial-gradient(1100px 560px at 50% 0%, rgba(214,174,99,0.16), rgba(214,174,99,0) 72%)',
    })
  } else {
    Object.assign(out, {
      '--bg-surface-alt': '#ece5d0',
      '--bg-surface-sunk': '#dfdac2',
      '--bronze': '#6e5228',
      '--border': 'rgba(22,53,40,0.15)',
      '--border-gold': 'rgba(166,132,66,0.4)',
      '--text-on-dark-muted': 'rgba(244,237,224,0.78)',
      '--on-accent': '#f9f0dd',
      '--on-gold': '#0a1f15',
      '--surface-sheen': 'linear-gradient(160deg, rgba(255,214,140,0.08) 0%, rgba(255,214,140,0) 40%, rgba(0,0,0,0) 65%, rgba(0,0,0,0.2) 100%)',
      '--bar-pattern': svgUrl(120, 48, `<g fill='none' stroke='#cfaa5e' stroke-opacity='.12' stroke-width='1' stroke-linecap='round'>${flake(24, 16, 7)}${flake(84, 34, 5)}</g>`),
      '--gutter-pattern': svgUrl(96, 96, `<g fill='none' stroke='#a68442' stroke-opacity='.16' stroke-width='1' stroke-linecap='round'>${flake(40, 26, 8)}${flake(58, 74, 5)}</g>`),
      '--page-wash': 'radial-gradient(1100px 560px at 50% 0%, rgba(166,132,66,0.13), rgba(166,132,66,0) 72%)',
    })
  }
  return out
}

// One <style> body covering every theme, so a ?theme= preview only has to flip data-theme.
export function themesCss(config: ThemeConfig): string {
  return THEME_IDS.map((id) => {
    const extra = Object.entries(seasonalVars(id, config.themes[id].colors))
      .map(([k, v]) => `;${k}:${v}`)
      .join('')
    return `[data-theme='${id}']{${themeVars(config.themes[id].colors)}${extra}}`
  }).join('\n')
}
