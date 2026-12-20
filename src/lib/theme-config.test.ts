import assert from 'node:test'
import test from 'node:test'
import { strict as a } from 'node:assert'
import {
  DEFAULT_THEME_CONFIG,
  FALLBACK_THEME,
  SEASONAL_CHRISTMAS_CONSTANT,
  seasonalVars,
  themesCss,
  contrastWarnings,
  parseThemeConfig,
  resolveTheme,
  scheduledTheme,
  themeVars,
  todayInVietnam,
} from './theme-config.ts'

void assert
const cfg = DEFAULT_THEME_CONFIG

// Auto-schedule boundary dates (Asia/Ho_Chi_Minh), inclusive on both ends. Christmas unlocked here; outside any window = FALLBACK_THEME (tet).
const AUTO: Array<[string, string]> = [
  ['2026-12-14', FALLBACK_THEME],
  ['2026-12-15', 'christmas'],
  ['2026-12-26', 'christmas'],
  ['2026-12-27', FALLBACK_THEME],
  ['2027-01-07', FALLBACK_THEME],
  ['2027-01-08', 'tet'],
  ['2027-02-20', 'tet'],
  ['2027-02-21', FALLBACK_THEME],
]
for (const [day, want] of AUTO) {
  test(`auto on ${day} -> ${want} (christmas unlocked)`, () => {
    a.equal(resolveTheme('auto', cfg, day, true), want)
  })
}

test('fallback theme is tet for the 2027 season', () => {
  a.equal(FALLBACK_THEME, 'tet')
})

test('Christmas is locked by default (constant false, env unset in tests)', () => {
  a.equal(SEASONAL_CHRISTMAS_CONSTANT, false)
})

test('lock: christmas never reaches visitors while disabled', () => {
  a.equal(resolveTheme('christmas', cfg, '2026-12-20', false), 'tet') // CMS override
  a.equal(resolveTheme('auto', cfg, '2026-12-20', false), 'tet') // schedule window
  a.equal(resolveTheme(undefined, cfg, '2026-12-20', false), 'tet')
  a.equal(resolveTheme('christmas', cfg, '2027-03-01', false), 'tet')
  a.equal(scheduledTheme(cfg, '2026-12-20', false), 'tet')
  // the lock only affects christmas
  a.equal(resolveTheme('default', cfg, '2026-12-20', false), 'default')
  a.equal(resolveTheme('dong-dem', cfg, '2026-12-20', false), 'dong-dem')
  a.equal(resolveTheme('tet', cfg, '2026-12-20', false), 'tet')
})

test('lock off (enabled): christmas override and window work', () => {
  a.equal(resolveTheme('christmas', cfg, '2026-12-14', true), 'christmas')
  a.equal(resolveTheme('auto', cfg, '2026-12-20', true), 'christmas')
})

test('manual override beats the schedule, both ways', () => {
  a.equal(resolveTheme('dong-dem', cfg, '2026-12-20', true), 'dong-dem') // inside Giáng sinh
  a.equal(resolveTheme('default', cfg, '2026-12-20', true), 'default')
  a.equal(resolveTheme('christmas', cfg, '2026-12-14', true), 'christmas') // outside any window
  a.equal(resolveTheme('tet', cfg, '2027-03-01', true), 'tet')
})

test('unknown or missing mode behaves like auto', () => {
  a.equal(resolveTheme(undefined, cfg, '2026-12-15', true), 'christmas')
  a.equal(resolveTheme('independence', cfg, '2026-12-15', true), 'christmas')
  a.equal(resolveTheme('', cfg, '2027-01-08', true), 'tet')
  a.equal(resolveTheme('', cfg, '2026-06-01', true), FALLBACK_THEME)
})

test('schedule disabled -> fallback everywhere, override still works', () => {
  const off = { ...cfg, schedule: { ...cfg.schedule, enabled: false } }
  a.equal(scheduledTheme(off, '2026-12-20', true), FALLBACK_THEME)
  a.equal(resolveTheme('auto', off, '2026-12-20', true), FALLBACK_THEME)
  a.equal(resolveTheme('default', off, '2026-12-20', true), 'default')
  a.equal(resolveTheme('tet', off, '2026-12-20', true), 'tet')
})

test('today is read in Asia/Ho_Chi_Minh, not UTC', () => {
  // 17:30 UTC on 14/12 is already 00:30 on 15/12 in Vietnam.
  a.equal(todayInVietnam(new Date('2026-12-14T17:30:00Z')), '2026-12-15')
  a.equal(todayInVietnam(new Date('2026-12-14T16:59:59Z')), '2026-12-14')
  // 16:59 UTC on 26/12 is 23:59 on 26/12 (still Giáng sinh); one minute later it is 27/12.
  a.equal(resolveTheme('auto', cfg, todayInVietnam(new Date('2026-12-26T16:59:00Z')), true), 'christmas')
  a.equal(resolveTheme('auto', cfg, todayInVietnam(new Date('2026-12-26T17:00:00Z')), true), FALLBACK_THEME)
})

test('CMS-edited window dates are honoured', () => {
  const moved = parseThemeConfig({ schedule: { windows: { christmas: { start: '2026-12-01', end: '2026-12-05' } } } })
  a.equal(scheduledTheme(moved, '2026-12-03', true), 'christmas')
  a.equal(scheduledTheme(moved, '2026-12-15', true), FALLBACK_THEME)
})

test('parseThemeConfig falls back field by field and never throws', () => {
  a.deepEqual(parseThemeConfig('not json'), cfg)
  a.deepEqual(parseThemeConfig(null), cfg)
  a.deepEqual(parseThemeConfig(undefined), cfg)
  const p = parseThemeConfig({
    themes: {
      tet: {
        colors: { primary: 'red', accent: '#112233' },
        banner: { ctaLink: 'javascript:alert(1)', image: 'data:x', title: 'Xuân' },
        effect: { type: 'confetti', intensity: 999 },
      },
    },
    schedule: { windows: { tet: { start: '2027-02-01', end: '2027-01-01' } } },
  })
  a.equal(p.themes.tet.colors.primary, cfg.themes.tet.colors.primary) // bad colour -> default
  a.equal(p.themes.tet.colors.accent, '#112233') // good colour kept
  a.equal(p.themes.tet.banner.ctaLink, cfg.themes.tet.banner.ctaLink) // unsafe link dropped
  a.equal(p.themes.tet.banner.image, cfg.themes.tet.banner.image)
  a.equal(p.themes.tet.banner.title, 'Xuân')
  a.equal(p.themes.tet.effect.type, cfg.themes.tet.effect.type)
  a.equal(p.themes.tet.effect.intensity, cfg.themes.tet.effect.intensity)
  a.deepEqual(p.schedule.windows.tet, cfg.schedule.windows.tet) // end before start -> default
})

test('seeded colours are readable in all four themes', () => {
  for (const id of ['default', 'tet', 'christmas', 'dong-dem'] as const) {
    a.deepEqual(contrastWarnings(cfg.themes[id].colors), [], id)
  }
})

test('contrast warning fires for unreadable colours', () => {
  const bad = { ...cfg.themes.default.colors, text: '#e0d8c8' }
  a.ok(contrastWarnings(bad).length > 0)
})

test('dark theme gets light-on-dark footer tokens, light themes keep the dark footer', () => {
  const dark = themeVars(cfg.themes['dong-dem'].colors)
  const light = themeVars(cfg.themes.default.colors)
  a.match(dark, /--text-on-dark:#f1e6d2/)
  a.match(dark, /--on-accent:#1a1109/)
  a.match(light, /--bg-dark:#2a1f1a/)
  a.match(light, /--on-accent:#ffffff/)
})

// The CMS saves parseThemeConfig() output back. The stored (v2, dense-home) config must survive that
// round trip with every field the backend validator requires, or saving an unchanged theme fails with
// "colors.dark must be a #rrggbb colour". Fixture = the seeded theme_config as stored in the CMS.
const STORED_V2 = {
  "schedule": {
    "enabled": false,
    "windows": {
      "christmas": {
        "end": "2026-12-26",
        "start": "2026-12-15"
      },
      "tet": {
        "end": "2027-02-20",
        "start": "2027-01-08"
      }
    }
  },
  "themes": {
    "christmas": {
      "art": {
        "footL": "/themes/noel-pine.webp",
        "footR": "/themes/noel-wreath.webp",
        "hang": "/themes/noel-bell.webp",
        "side1": "/themes/noel-gift.webp"
      },
      "banner": {
        "active": true,
        "ctaLabel": "",
        "ctaLink": "",
        "image": "/themes/noel-hero-d.webp",
        "imageMobile": "/themes/noel-hero-m.webp",
        "subtitle": "",
        "title": ""
      },
      "colors": {
        "accent": "#cfaa5e",
        "background": "#faeede",
        "dark": "#0a1f15",
        "darkWarm": "#0d241a",
        "inlay": "#cfaa5e",
        "primary": "#831c20",
        "surface": "#fdf4e6",
        "text": "#2a1f1a"
      },
      "effect": {
        "enabled": true,
        "intensity": 50,
        "type": "snow"
      },
      "sheen": true
    },
    "default": {
      "art": {},
      "banner": {
        "active": false,
        "ctaLabel": "",
        "ctaLink": "",
        "image": "",
        "imageMobile": "",
        "subtitle": "",
        "title": ""
      },
      "colors": {
        "accent": "#c9a961",
        "background": "#f4ede0",
        "dark": "#2a1f1a",
        "darkWarm": "#1e140a",
        "inlay": "",
        "primary": "#8b1e1e",
        "surface": "#fffdf7",
        "text": "#2a1f1a"
      },
      "effect": {
        "enabled": false,
        "intensity": 0,
        "type": "none"
      },
      "sheen": false
    },
    "dong-dem": {
      "art": {},
      "banner": {
        "active": false,
        "ctaLabel": "",
        "ctaLink": "",
        "image": "",
        "imageMobile": "",
        "subtitle": "",
        "title": ""
      },
      "colors": {
        "accent": "#e4c377",
        "background": "#17110c",
        "dark": "#0e0a07",
        "darkWarm": "#2a1d10",
        "inlay": "",
        "primary": "#d9ac55",
        "surface": "#221a13",
        "text": "#f4ede0"
      },
      "effect": {
        "enabled": false,
        "intensity": 40,
        "type": "embers"
      },
      "sheen": false
    },
    "tet": {
      "art": {
        "footL": "/themes/tet-dao.webp",
        "footR": "/themes/tet-mai.webp",
        "side1": "/themes/tet-banh-chung.webp"
      },
      "banner": {
        "active": true,
        "ctaLabel": "",
        "ctaLink": "",
        "image": "/themes/tet-hero-d.webp",
        "imageMobile": "/themes/tet-hero-m.webp",
        "subtitle": "",
        "title": ""
      },
      "colors": {
        "accent": "#d6ae63",
        "background": "#faeede",
        "dark": "#4c0503",
        "darkWarm": "#6d0b08",
        "inlay": "#d6ae63",
        "primary": "#8a1a12",
        "surface": "#fdf4e6",
        "text": "#2a1f1a"
      },
      "effect": {
        "enabled": true,
        "intensity": 50,
        "type": "petals"
      },
      "sheen": true
    }
  },
  "version": 2
}

const HEX6 = /^#[0-9a-fA-F]{6}$/
test('saving the stored theme config unchanged keeps the v2 fields the backend requires', () => {
  const saved = JSON.parse(JSON.stringify(parseThemeConfig(JSON.stringify(STORED_V2))))
  for (const id of ['default', 'tet', 'christmas', 'dong-dem'] as const) {
    const was = STORED_V2.themes[id]
    const now = saved.themes[id]
    a.match(now.colors.dark, HEX6, `${id}.colors.dark`)
    a.match(now.colors.darkWarm, HEX6, `${id}.colors.darkWarm`)
    a.equal(now.colors.dark, was.colors.dark)
    a.equal(now.colors.darkWarm, was.colors.darkWarm)
    a.equal(now.colors.inlay, was.colors.inlay)
    a.deepEqual(now.art, was.art)
    a.equal(now.sheen, was.sheen)
    a.equal(now.banner.imageMobile, was.banner.imageMobile)
    if (was.banner.image !== '') a.equal(now.banner.image, was.banner.image)
  }
  a.deepEqual(saved.schedule, STORED_V2.schedule)
})

test('a config with no v2 fields still saves with valid dark colours', () => {
  const saved = parseThemeConfig(JSON.stringify({ themes: { tet: { colors: { primary: '#8a1a12' } } } }))
  for (const id of ['default', 'tet', 'christmas', 'dong-dem'] as const) {
    a.match(saved.themes[id].colors.dark ?? '', HEX6)
    a.match(saved.themes[id].colors.darkWarm ?? '', HEX6)
  }
})

test('invalid v2 values are still rejected (fall back, never passed through)', () => {
  const bad = JSON.parse(JSON.stringify(STORED_V2))
  bad.themes.tet.colors.dark = 'red'
  bad.themes.tet.art = { side1: 'javascript:alert(1)', nope: '/x.webp' }
  bad.themes.tet.banner.imageMobile = '//evil.test/x.webp'
  const saved = parseThemeConfig(JSON.stringify(bad)).themes.tet
  a.equal(saved.colors.dark, '#4c0503')
  a.deepEqual(saved.art, {})
  a.notEqual(saved.banner.imageMobile, '//evil.test/x.webp')
})

test('seasonal tokens: only tet and christmas get extras; default and dong-dem output is unchanged', () => {
  a.deepEqual(seasonalVars('default', cfg.themes.default.colors), {})
  a.deepEqual(seasonalVars('dong-dem', cfg.themes['dong-dem'].colors), {})
  const tet = seasonalVars('tet', cfg.themes.tet.colors)
  a.equal(tet['--bg-dark'], '#4c0503')
  a.match(tet['--bar-pattern'], /^url\("data:image\/svg\+xml,/)
  a.equal(seasonalVars('christmas', cfg.themes.christmas.colors)['--bg-dark'], '#0a1f15')
  const css = themesCss(cfg)
  a.match(css, /\[data-theme='default'\]\{[^}]*\}/)
  a.ok(!/\[data-theme='default'\]\{[^}]*--bar-pattern/.test(css))
  a.ok(!/\[data-theme='dong-dem'\]\{[^}]*--bar-pattern/.test(css))
})
