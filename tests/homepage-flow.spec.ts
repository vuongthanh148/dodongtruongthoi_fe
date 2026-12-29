import { expect, test, type Page } from '@playwright/test'

// The order of the home page, decided on 29/12/2026. The paintings follow the banner at once and run without a break;
// trust comes only after them. Any block added, moved or slipped in between fails here.
const ORDER = ['banner', 'paintings', 'trust', 'occasions', 'size', 'craft', 'photos', 'articles', 'footer']
const WIDTHS = [
  { width: 375, shown: 6 },
  { width: 768, shown: 6 },
  { width: 1440, shown: 8 },
]

type Json = { data: Array<Record<string, unknown>> }

/** Opens the home page read-only. `count` serves that many paintings instead of the shop's own. */
async function openHome(page: Page, width: number, count?: number): Promise<number> {
  let total = 0
  await page.route(/\/api\/v1\//, async (route) => {
    if (route.request().method() !== 'GET') return route.abort()
    const response = await route.fetch()
    const headers = { ...response.headers(), 'access-control-allow-origin': '*' }
    if (!/\/products(\?|$)/.test(new URL(route.request().url()).pathname)) return route.fulfill({ response, headers })
    const body = (await response.json()) as Json
    if (count !== undefined) {
      const own = body.data
      body.data = Array.from({ length: count }, (_, i) => ({ ...own[i % own.length], id: i < own.length ? own[i].id : `extra-${i}` }))
    }
    total = body.data.length
    await route.fulfill({ status: 200, headers: { ...headers, 'content-encoding': '' }, contentType: 'application/json', body: JSON.stringify(body) })
  })
  // Tall enough to hold the banner and every painting, so each point between them can be looked at.
  await page.setViewportSize({ width, height: 2400 })
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect.poll(() => total, { message: 'the page must read the catalogue' }).toBeGreaterThan(0)
  return total
}

/** Every way the page breaks the order; an empty list means it is right. */
function flowProblems(page: Page): Promise<string[]> {
  return page.evaluate((order) => {
    const problems: string[] = []
    const seen = (el: Element) => {
      const r = el.getBoundingClientRect()
      return r.width > 1 && r.height > 1 && getComputedStyle(el).display !== 'none'
    }
    const blocks = [...document.querySelectorAll<HTMLElement>('[data-home]')].filter(seen)
    const names = blocks.map((b) => b.dataset.home)
    if (names.join() !== order.join()) problems.push(`order is ${names.join(' > ')}`)
    blocks.forEach((b, i) => {
      const next = blocks[i + 1]
      if (next && next.getBoundingClientRect().top < b.getBoundingClientRect().bottom - 1) problems.push(`${next.dataset.home} starts above the end of ${b.dataset.home}`)
      // Nothing visible may stand between two blocks without being a block itself. The strut above the footer is empty.
      for (let el = b.nextElementSibling; el && el !== next; el = el.nextElementSibling) {
        if (next && seen(el) && (el.textContent?.trim() || el.querySelector('img,svg,video'))) problems.push(`something stands between ${b.dataset.home} and ${next.dataset.home}`)
      }
    })

    const banner = document.querySelector('[data-home="banner"]')
    const block = document.querySelector('[data-home="paintings"]')
    const grid = block?.querySelector('[data-paintings]')
    if (!banner || !block || !grid) return [...problems, 'banner or paintings missing']
    const cells = [...grid.children].filter(seen)
    const isPainting = (el: Element) => el.hasAttribute('data-painting')
    const last = cells.findLastIndex(isPainting)
    if (last < 0) problems.push('no painting')
    if (!cells.slice(0, last + 1).every(isPainting)) problems.push('something stands between two paintings')
    // Behind the last painting only the tile that fills the empty cells.
    if (!cells.slice(last + 1).every((el) => el.hasAttribute('data-filler')) || cells.length - last > 2) problems.push('something other than the filler tile follows the last painting in the grid')

    // Look at the page itself, down five lines from the end of the banner to the end of the last painting: whatever is
    // there must belong to the title row, to a painting or to the filler tile.
    if (last >= 0) {
      const title = block.querySelector('h2')?.closest('.dd-sec-row')
      const from = banner.getBoundingClientRect().bottom + 2
      const to = cells[last].getBoundingClientRect().bottom - 2
      const box = grid.getBoundingClientRect()
      for (const share of [0.04, 0.27, 0.5, 0.73, 0.96]) {
        for (let y = from; y < to; y += 6) {
          const el = document.elementFromPoint(box.left + box.width * share, y)
          const ok = !el || el === block || el.contains(block) || (block.contains(el) && el.contains(grid)) || title?.contains(el) || el === grid || cells.some((c) => c.contains(el))
          if (!ok) {
            problems.push(`<${el.tagName.toLowerCase()}> "${el.textContent?.trim().slice(0, 30)}" lies between the banner and the last painting`)
            y = to
          }
        }
      }
    }
    return [...new Set(problems)]
  }, ORDER)
}

for (const { width, shown } of WIDTHS) {
  test(`home: banner, then an unbroken run of paintings, then trust, at ${width}px`, async ({ page }) => {
    const total = await openHome(page, width)
    expect(await flowProblems(page)).toEqual([])
    await expect(page.locator('[data-painting]:visible')).toHaveCount(Math.min(shown, total))
  })

  test(`home: the check catches anything slipped in, at ${width}px`, async ({ page }) => {
    await openHome(page, width)
    // Each intruder goes in, must be reported, and comes out again.
    for (const [place, where, selector] of [
      ['between banner and paintings', 'afterend', '[data-home="banner"]'],
      ['above the title', 'beforebegin', '[data-home="paintings"] .dd-sec-row'],
      ['between the title and the grid', 'beforebegin', '[data-paintings]'],
      ['between two paintings', 'afterend', '[data-painting]:nth-child(2)'],
      ['inside the last visible painting row', 'afterend', '[data-painting]:nth-child(5)'],
    ] as const) {
      await page.evaluate(([w, s]) => document.querySelector(s)!.insertAdjacentHTML(w as InsertPosition, '<div id="intruder" style="height:42px;background:#fff">Miễn phí giao hàng</div>'), [where, selector])
      expect(await flowProblems(page), `an intruder ${place} must be reported`).not.toEqual([])
      await page.evaluate(() => document.getElementById('intruder')!.remove())
      expect(await flowProblems(page)).toEqual([])
    }
    // Trust moved back above the paintings.
    await page.evaluate(() => document.querySelector('[data-home="paintings"]')!.before(document.querySelector('[data-home="trust"]')!))
    expect(await flowProblems(page), 'trust before the paintings must be reported').not.toEqual([])
  })

  for (const count of [3, 5, 7, 8, 10]) {
    test(`home: ${count} paintings in the catalogue, at ${width}px`, async ({ page }) => {
      await openHome(page, width, count)
      // Owner's decision: the button never shows a number, whatever the size of the catalogue. Both variants are checked,
      // the one hidden at this width too. The arrow of the desktop link is decoration.
      await expect(page.getByRole('link', { name: 'Xem tất cả mẫu tranh', exact: true })).toHaveCount(1)
      const seeAll = await page.locator('[data-home="paintings"] a[href="/products"]').evaluateAll((links) => links.map((a) => `${a.textContent}${a.getAttribute('aria-label') ?? ''}${a.getAttribute('title') ?? ''}`.replace(/\s*→$/, '').trim()))
      expect(seeAll).toEqual(['Xem tất cả mẫu tranh', 'Xem tất cả mẫu tranh'])
      // What is painted, with the space before the arrow.
      const painted = await page.locator('[data-home="paintings"] a[href="/products"]').filter({ visible: true }).evaluate((a) => (a as HTMLElement).innerText)
      expect(painted).toBe(width >= 1024 ? 'Xem tất cả mẫu tranh →' : 'Xem tất cả mẫu tranh')
      await expect(page.locator('[data-painting]:visible')).toHaveCount(Math.min(shown, count))
      expect(await flowProblems(page)).toEqual([])
      // Four columns: the filler tile is there exactly when the last row is not full.
      await expect(page.locator('[data-filler]:visible')).toHaveCount(width >= 1024 && Math.min(shown, count) % 4 ? 1 : 0)
    })
  }
}

for (const width of [768, 820, 912, 1023, 1024, 1199, 1200, 1440, 1920]) {
  test(`home: the banner photo and controls stay inside card G at ${width}px`, async ({ page }) => {
    await openHome(page, width)
    const rows = await page.locator('.desk-banner').evaluate((card) => {
      const c = card.getBoundingClientRect()
      const nav = card.querySelector('.desk-banner-nav')!.getBoundingClientRect()
      return [...card.querySelectorAll('.desk-banner-cols')].map((slide) => {
        const photo = slide.querySelector('.desk-banner-photo')!.getBoundingClientRect()
        const button = slide.querySelector('.desk-banner-cta')!.getBoundingClientRect()
        return { above: photo.top - c.top, below: c.bottom - photo.bottom, buttonToControls: nav.top - button.bottom }
      })
    })
    expect(rows.length).toBeGreaterThan(0)
    for (const row of rows) {
      expect(row.above).toBeGreaterThanOrEqual(12)
      expect(row.below).toBeGreaterThanOrEqual(12)
      expect(row.buttonToControls).toBeGreaterThanOrEqual(-1)
    }
  })
}
