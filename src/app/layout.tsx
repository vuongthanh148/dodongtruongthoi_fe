import type { Metadata } from 'next'
import { Be_Vietnam_Pro, JetBrains_Mono, Lora, Playfair_Display } from 'next/font/google'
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

const beVietnam = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-be-vietnam',
})

const lora = Lora({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-lora',
})

const playfair = Playfair_Display({
  subsets: ['latin', 'vietnamese'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
})

// Kept for inline font-family styles still in components (not for headings or labels).
const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-jetbrains',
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

// Theme = lock (Christmas switch) > CMS override (active_theme) > schedule (theme_config) > FALLBACK_THEME (see lib/theme-config.ts). Fetched with no-store on every
// request, so a CMS change shows up on the next page load without a redeploy. If the API is down, the seeded
// defaults (including the Giáng sinh / Tết schedule and the fallback theme) still apply.
async function getThemeState(): Promise<{ theme: ThemeId; config: ThemeConfig }> {
  let mode: unknown
  let configRaw: unknown
  try {
    const response = await fetch(`${API_BASE}/api/v1/settings`, { cache: 'no-store', signal: AbortSignal.timeout(4000) })
    if (response.ok) {
      const payload = (await response.json()) as Record<string, unknown> | undefined
      const settings = ((payload?.data as Record<string, unknown> | undefined) ?? payload ?? {}) as Record<string, unknown>
      mode = settings.active_theme
      configRaw = settings.theme_config
    }
  } catch {
    // fall through to defaults
  }
  const config = parseThemeConfig(configRaw)
  return { theme: resolveTheme(mode, config, todayInVietnam(new Date())), config }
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
      className={`${beVietnam.variable} ${lora.variable} ${playfair.variable} ${jetbrains.variable}`}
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
