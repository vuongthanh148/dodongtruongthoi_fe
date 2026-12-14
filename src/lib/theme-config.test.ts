import assert from 'node:test'
import test from 'node:test'
import { strict as a } from 'node:assert'
import {
  DEFAULT_THEME_CONFIG,
  contrastWarnings,
  parseThemeConfig,
  resolveTheme,
  scheduledTheme,
  themeVars,
  todayInVietnam,
} from './theme-config.ts'

void assert
const cfg = DEFAULT_THEME_CONFIG

// Auto-schedule boundary dates (Asia/Ho_Chi_Minh), inclusive on both ends.
const AUTO: Array<[string, string]> = [
  ['2026-12-14', 'default'],
  ['2026-12-15', 'christmas'],
  ['2026-12-26', 'christmas'],
  ['2026-12-27', 'default'],
  ['2027-01-07', 'default'],
  ['2027-01-08', 'tet'],
  ['2027-02-20', 'tet'],
  ['2027-02-21', 'default'],
]
for (const [day, want] of AUTO) {
  test(`auto on ${day} -> ${want}`, () => {
    a.equal(resolveTheme('auto', cfg, day), want)
  })
}

test('manual override beats the schedule, both ways', () => {
  a.equal(resolveTheme('dong-dem', cfg, '2026-12-20'), 'dong-dem') // inside Giáng sinh
  a.equal(resolveTheme('default', cfg, '2026-12-20'), 'default')
  a.equal(resolveTheme('christmas', cfg, '2026-12-14'), 'christmas') // outside any window
  a.equal(resolveTheme('tet', cfg, '2027-03-01'), 'tet')
})

test('unknown or missing mode behaves like auto', () => {
  a.equal(resolveTheme(undefined, cfg, '2026-12-15'), 'christmas')
  a.equal(resolveTheme('independence', cfg, '2026-12-15'), 'christmas')
  a.equal(resolveTheme('', cfg, '2027-01-08'), 'tet')
})

test('schedule disabled -> default everywhere, override still works', () => {
  const off = { ...cfg, schedule: { ...cfg.schedule, enabled: false } }
  a.equal(scheduledTheme(off, '2026-12-20'), 'default')
  a.equal(resolveTheme('auto', off, '2026-12-20'), 'default')
  a.equal(resolveTheme('tet', off, '2026-12-20'), 'tet')
})

test('today is read in Asia/Ho_Chi_Minh, not UTC', () => {
  // 17:30 UTC on 14/12 is already 00:30 on 15/12 in Vietnam.
  a.equal(todayInVietnam(new Date('2026-12-14T17:30:00Z')), '2026-12-15')
  a.equal(todayInVietnam(new Date('2026-12-14T16:59:59Z')), '2026-12-14')
  // 16:59 UTC on 26/12 is 23:59 on 26/12 (still Giáng sinh); one minute later it is 27/12.
  a.equal(resolveTheme('auto', cfg, todayInVietnam(new Date('2026-12-26T16:59:00Z'))), 'christmas')
  a.equal(resolveTheme('auto', cfg, todayInVietnam(new Date('2026-12-26T17:00:00Z'))), 'default')
})

test('CMS-edited window dates are honoured', () => {
  const moved = parseThemeConfig({ schedule: { windows: { christmas: { start: '2026-12-01', end: '2026-12-05' } } } })
  a.equal(scheduledTheme(moved, '2026-12-03'), 'christmas')
  a.equal(scheduledTheme(moved, '2026-12-15'), 'default')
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
