'use client'

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from 'react'
import { isThemeId, THEME_LABELS, type ThemeConfig, type ThemeId } from '@/lib/theme-config'

export const THEME_PREVIEW_KEY = 'ddtt-theme-preview'

// The preview itself is written to sessionStorage by the inline script in <head> (before first paint);
// this store only reads it. Server snapshot is null, so hydration matches the server-rendered theme.
const listeners = new Set<() => void>()
function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}
function readPreview(): ThemeId | null {
  try {
    const v = sessionStorage.getItem(THEME_PREVIEW_KEY)
    return isThemeId(v) ? v : null
  } catch {
    return null
  }
}
function clearPreview() {
  try {
    sessionStorage.removeItem(THEME_PREVIEW_KEY)
  } catch {}
  document.documentElement.removeAttribute('data-preview')
  listeners.forEach((l) => l())
}

interface ThemeContextValue {
  theme: ThemeId
  config: ThemeConfig
  previewing: boolean
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme(): ThemeContextValue {
  const v = useContext(ThemeContext)
  if (!v) throw new Error('useTheme must be used inside ThemeProvider')
  return v
}

// Holds the theme the server resolved (override > schedule > default). A `?theme=` preview (kept in
// sessionStorage for the tab only) swaps it on the client; real visitors never carry one.
export function ThemeProvider({
  serverTheme,
  config,
  children,
}: {
  serverTheme: ThemeId
  config: ThemeConfig
  children: React.ReactNode
}) {
  const preview = useSyncExternalStore(subscribe, readPreview, () => null)

  const theme = preview ?? serverTheme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const value = useMemo(() => ({ theme, config, previewing: preview !== null }), [theme, config, preview])

  return (
    <ThemeContext.Provider value={value}>
      {preview && (
        // Top bar. The 40px it needs is reserved by `html[data-preview] body` (set before first paint), so it never covers content or shifts it.
        <div
          role="status"
          className="absolute inset-x-0 top-0 z-50 flex h-10 items-center justify-center gap-2 px-3 text-[13px] font-semibold"
          style={{ background: '#111827', color: '#fff' }}
        >
          Xem thử giao diện: {THEME_LABELS[preview]}
          <button type="button" className="inline-flex min-h-8 items-center rounded-full px-2 text-[13px] underline" onClick={clearPreview}>
            Tắt
          </button>
        </div>
      )}
      {children}
    </ThemeContext.Provider>
  )
}
