// Promo styling per theme. Pure (no imports) so `node --test` can run it.
// Colours live in globals.css (.promo-badge, .promo-notice); this file only holds the wording.
// Only an active theme changes the wording; the default theme keeps the plain "Ưu đãi".

export type PromoThemeId = 'default' | 'tet' | 'christmas' | 'dong-dem'

const PROMO_LABELS: Record<PromoThemeId, string> = {
  default: 'Ưu đãi',
  tet: 'Ưu đãi Tết',
  christmas: 'Ưu đãi Giáng sinh',
  'dong-dem': 'Ưu đãi',
}

export function promoLabel(theme: string): string {
  return PROMO_LABELS[theme as PromoThemeId] ?? PROMO_LABELS.default
}
