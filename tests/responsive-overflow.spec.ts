import { test, expect } from '@playwright/test'

// Smoke test: no route should ever produce horizontal overflow, at any of these
// phone, tablet and desktop widths. This does not check
// visual fidelity — just the most common responsive-layout footgun.
// Run with: npx playwright test (dev server must be reachable at baseURL)

const WIDTHS = [320, 360, 375, 390, 768, 1024, 1440]

const ROUTES = [
  '/',
  '/products',
  '/categories',
  '/categories/tranh-phong-thuy',
  '/products/coi-nguon-que-huong',
  '/saved',
  '/cart',
  '/checkout',
  '/orders',
  '/faq',
  '/how-to-buy',
  '/craft-village',
  '/guides',
  '/guides/how-to-choose-coi-nguon',
  '/contact',
]

for (const route of ROUTES) {
  for (const width of WIDTHS) {
    test(`${route} has no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(route)
      await page.waitForLoadState('networkidle')

      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }))

      expect(
        scrollWidth,
        `document.documentElement.scrollWidth (${scrollWidth}) exceeds clientWidth (${clientWidth}) at ${width}px on ${route}`
      ).toBeLessThanOrEqual(clientWidth)
    })
  }
}
