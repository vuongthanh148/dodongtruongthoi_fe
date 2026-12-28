import { expect, test } from '@playwright/test'

// The marks under the phone banner's photo sit 22px apart. Their tap areas once overlapped, so a tap on the middle of
// mark 1 opened banner 2. A tap anywhere on a mark must open its own banner.
for (const width of [320, 390, 430]) {
  test(`phone banner: each mark opens its own banner at ${width}px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true })
    const page = await context.newPage()
    // Read-only, and readable from localhost: the live API only allows the shop's own address.
    await page.route(/\/api\/v1\//, async (route) => {
      if (route.request().method() !== 'GET') return route.abort()
      const response = await route.fetch()
      await route.fulfill({ response, headers: { ...response.headers(), 'access-control-allow-origin': '*' } })
    })
    await page.goto('/', { waitUntil: 'networkidle' })
    const marks = page.locator('.phone-banner [role="group"] button')
    await expect(marks.first(), 'needs two or more active banners').toBeVisible()
    const count = await marks.count()
    const order = [...Array(count).keys()]
    // Forwards, then backwards, on the left end, the middle and the right end of the line.
    for (const at of [0.05, 0.5, 0.95]) {
      for (const i of [...order, ...order.toReversed()]) {
        const line = (await marks.nth(i).locator('span').boundingBox())!
        await page.touchscreen.tap(line.x + line.width * at, line.y + line.height / 2)
        await expect(marks.nth(i), `mark ${i + 1}, tapped at ${at}`).toHaveAttribute('aria-current', 'true')
        await expect(page.locator('.phone-banner [role="group"] button[aria-current="true"]')).toHaveCount(1)
        await expect(page.locator('.phone-banner .phone-banner-cols:not([inert]) .phone-banner-title')).toHaveCount(1)
        const label = await marks.nth(i).getAttribute('aria-label')
        const title = await page.locator('.phone-banner .phone-banner-cols:not([inert]) .phone-banner-title').innerText()
        expect(label!.replace(/\s+/g, ' ')).toContain(title.replace(/\s+/g, ' ').trim())
      }
    }
    await page.unrouteAll({ behavior: 'ignoreErrors' })
    await context.close()
  })
}
