import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { SHOP_EMAIL, SITE_DESCRIPTION, SITE_NAME, SITE_URL, SOCIAL_LINKS } from '@/lib/constants'
import { parseThemeConfig, resolveTheme, themesCss, todayInVietnam, type ThemeConfig, type ThemeId } from '@/lib/theme-config'
import { ThemeProvider } from '@/components/theme/ThemeProvider'
import { ThemeEffects } from '@/components/theme/ThemeEffects'
import { localBusinessJsonLd } from '@/lib/seo'
import SWRProvider from '@/components/providers/SWRProvider'
import { GoogleAnalytics } from '@next/third-parties/google'
import GAPageview from '@/components/providers/GAPageview'
import { SiteGutter } from '@/components/theme/seasonal/SiteGutter'
import ScrollToTop from '@/components/providers/ScrollToTop'
import { SETTINGS_TAG } from '@/lib/settings-tag'

// Noto Serif and Noto Sans live in ./fonts (SIL Open Font License, fonts/OFL.txt), so a build never needs Google Fonts.
// Each family is two files, Vietnamese letters and Latin; globals.css lists both in --font-heading and --font-body.
const serifVietnamese = localFont({
  src: [
    { path: './fonts/noto-serif-vietnamese.woff2', weight: '500 700', style: 'normal' },
  ],
  variable: '--font-noto-serif-vi',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB' }],
})
const serifLatin = localFont({
  src: [
    { path: './fonts/noto-serif-latin.woff2', weight: '500 700', style: 'normal' },
  ],
  variable: '--font-noto-serif-latin',
  adjustFontFallback: 'Times New Roman',
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
})
const sansVietnamese = localFont({
  src: [
    { path: './fonts/noto-sans-vietnamese.woff2', weight: '400 700', style: 'normal' },
  ],
  variable: '--font-noto-sans-vi',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB' }],
})
const sansLatin = localFont({
  src: [
    { path: './fonts/noto-sans-latin.woff2', weight: '400 700', style: 'normal' },
  ],
  variable: '--font-noto-sans-latin',
  adjustFontFallback: 'Arial',
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
})
// Italics are used in a few small notes only: their own families, not preloaded, so a page without italics never loads them.
// globals.css puts them on `.italic`; for an inline italic use --font-accent-italic.
const serifVietnameseItalic = localFont({
  src: './fonts/noto-serif-vietnamese-italic.woff2',
  weight: '500 700',
  style: 'italic',
  variable: '--font-noto-serif-vi-italic',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB' }],
})
const serifLatinItalic = localFont({
  src: './fonts/noto-serif-latin-italic.woff2',
  weight: '500 700',
  style: 'italic',
  variable: '--font-noto-serif-latin-italic',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
})
const sansVietnameseItalic = localFont({
  src: './fonts/noto-sans-vietnamese-italic.woff2',
  weight: '400 700',
  style: 'italic',
  variable: '--font-noto-sans-vi-italic',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB' }],
})
const sansLatinItalic = localFont({
  src: './fonts/noto-sans-latin-italic.woff2',
  weight: '400 700',
  style: 'italic',
  variable: '--font-noto-sans-latin-italic',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `Tranh đồng, đồ đồng Đại Bái thủ công | ${SITE_NAME}`,
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: SITE_URL },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: SITE_NAME,
    title: `Tranh đồng, đồ đồng Đại Bái thủ công | ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    images: [{ url: '/chim-lac.png', width: 2018, height: 1113 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: ['/chim-lac.png'],
  },
}

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/chim-lac.png`,
  email: SHOP_EMAIL,
  sameAs: Object.values(SOCIAL_LINKS),
}

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: 'vi-VN',
}

// GA4 property dodong.store. Set NEXT_PUBLIC_GA_ID in the Vercel env; the fallback keeps tracking on if it is missing.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-BCT2BFZE58'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'

// Theme = lock (Christmas switch) > CMS override (active_theme) > schedule (theme_config) > FALLBACK_THEME (see lib/theme-config.ts).
// Settings are cached up to a minute and an admin save drops the copy at once (/api/settings/refresh). A page not visited
// for a while may show the previous copy once while it renews (max one day, see expireTime). If the backend is down while a
// page renews, the stored copy is read again as fresh (a year, same cache entry, no network), so the old theme stays; the
// year only applies to that read, the normal fetch still renews the entry after 60 s. Only with no copy at all do the seeded
// defaults (including the Giáng sinh / Tết schedule and the fallback theme) apply.
async function fetchThemeSettings(revalidate: number, timeoutMs: number): Promise<Record<string, unknown> | null> {
  try {
    const response = await fetch(`${API_BASE}/api/v1/settings`, { next: { revalidate, tags: [SETTINGS_TAG] }, signal: AbortSignal.timeout(timeoutMs) })
    if (!response.ok) return null
    const payload = (await response.json()) as Record<string, unknown> | undefined
    return ((payload?.data as Record<string, unknown> | undefined) ?? payload ?? {}) as Record<string, unknown>
  } catch {
    return null
  }
}

async function getThemeState(): Promise<{ theme: ThemeId; config: ThemeConfig }> {
  const settings = (await fetchThemeSettings(60, 4000)) ?? (await fetchThemeSettings(31536000, 1000)) ?? {}
  const config = parseThemeConfig(settings.theme_config)
  return { theme: resolveTheme(settings.active_theme, config, todayInVietnam(new Date())), config }
}

// Runs before first paint: applies a ?theme= preview (tab-only, sessionStorage) so there is no flash of the wrong theme.
const PREVIEW_SCRIPT = `(function(){try{if(sessionStorage.getItem('ddtt-fx-off')==='1')document.documentElement.setAttribute('data-fx','off');var K='ddtt-theme-preview',ok=['default','tet','christmas','dong-dem'],q=new URLSearchParams(location.search).get('theme');if(q==='auto')sessionStorage.removeItem(K);else if(ok.indexOf(q)>-1)sessionStorage.setItem(K,q);var v=sessionStorage.getItem(K);if(v&&ok.indexOf(v)>-1){document.documentElement.setAttribute('data-theme',v);document.documentElement.setAttribute('data-preview','1')}}catch(e){}})()`

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { theme: activeTheme, config: themeConfig } = await getThemeState()

  return (
    <html
      lang="vi"
      data-theme={activeTheme}
      suppressHydrationWarning
      className={`${serifVietnamese.variable} ${serifLatin.variable} ${sansVietnamese.variable} ${sansLatin.variable} ${serifVietnameseItalic.variable} ${serifLatinItalic.variable} ${sansVietnameseItalic.variable} ${sansLatinItalic.variable}`}
    >
      <head>
        <style id="theme-vars" dangerouslySetInnerHTML={{ __html: themesCss(themeConfig) }} />
        <script dangerouslySetInnerHTML={{ __html: PREVIEW_SCRIPT }} />
      </head>
      <body suppressHydrationWarning className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
        <ScrollToTop />
        <ThemeProvider serverTheme={activeTheme} config={themeConfig}>
          <ThemeEffects />
          <SiteGutter />
          <SWRProvider>
            <main>{children}</main>
          </SWRProvider>
        </ThemeProvider>
      </body>
      {GA_ID ? (
        <>
          <GoogleAnalytics gaId={GA_ID} />
          <GAPageview />
        </>
      ) : null}
    </html>
  )
}
