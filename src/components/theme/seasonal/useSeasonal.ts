'use client'

import { seasonalFor, type SeasonalArt } from '@/lib/seasonal'
import { useTheme } from '../ThemeProvider'

/** The full-page art for the active theme, or null for default and dong-dem (those themes render exactly as before). */
export function useSeasonal(): SeasonalArt | null {
  return seasonalFor(useTheme().theme)
}
