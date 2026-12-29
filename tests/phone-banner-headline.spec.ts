import { expect, test } from '@playwright/test'

// On an iPhone the first headline once ended in "...": Safari needed a fourth line and the card cut it.
// Chrome fits the headlines on three lines, so the fourth is also forced here with a narrower headline.
for (const width of [320, 390, 430]) {
  test(`phone banner: every headline shows in full at ${width}px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true })
    const page = await context.newPage()
    // Read-only, and readable from localhost: the live API only allows the shop's own address.
    await page.route(/\/api\/v1\//, async (route) => {
      if (route.request().method() !== 'GET') return route.abort()
      const response = await route.fetch()
      await route.fulfill({ response, headers: { ...response.headers(), 'access-control-allow-origin': '*' } })
    })
    await page.goto('/', { waitUntil: 'networkidle' })
    const slides = page.locator('.phone-banner .phone-banner-cols:has(.phone-banner-title)')
    await expect(slides.first(), 'needs an active banner').toBeVisible()

    const measure = () =>
      slides.evaluateAll((all) =>
        all.map((slide) => {
          const title = slide.querySelector<HTMLElement>('.phone-banner-title')!
          const words = slide.querySelector('a span')!.getBoundingClientRect()
          const card = slide.closest('.phone-banner')!.getBoundingClientRect()
          const range = document.createRange()
          range.selectNodeContents(title)
          const text = range.getBoundingClientRect()
          return {
            title: title.innerText,
            lines: Math.round(title.getBoundingClientRect().height / 22),
            clamp: getComputedStyle(title).webkitLineClamp,
            hidden: Math.max(title.scrollHeight - title.clientHeight, title.scrollWidth - title.clientWidth),
            aboveLink: words.top - title.getBoundingClientRect().bottom,
            linkInCard: card.bottom - words.bottom,
            beforePhoto: slide.querySelector('.phone-banner-photo')!.getBoundingClientRect().left - text.right,
          }
        }),
      )
    const check = (rows: Awaited<ReturnType<typeof measure>>) => {
      for (const row of rows) {
        expect(row.clamp, row.title).toBe('none')
        expect(row.hidden, row.title).toBeLessThanOrEqual(0)
        expect(row.aboveLink, row.title).toBeGreaterThanOrEqual(0)
        expect(row.linkInCard, row.title).toBeGreaterThan(0)
        expect(row.beforePhoto, row.title).toBeGreaterThan(0)
      }
    }
    check(await measure())

    // Safari's break of the first headline: "Tinh hoa / đồng / Việt - / Bộ sưu tập mới".
    await slides.first().evaluate((slide) => {
      slide.querySelector<HTMLElement>('.phone-banner-title > span')!.style.width = '76px'
    })
    const forced = await measure()
    expect(forced[0].lines).toBe(4)
    check(forced)

    // Focusing a mark must not scroll the card's inside.
    await page.locator('.phone-banner [role="group"] button').last().focus()
    expect(await page.locator('.phone-banner').evaluate((card) => card.scrollTop)).toBe(0)

    await page.unrouteAll({ behavior: 'ignoreErrors' })
    await context.close()
  })
}
