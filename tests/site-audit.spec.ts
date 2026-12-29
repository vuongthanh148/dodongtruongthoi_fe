import { expect, test, type Page } from '@playwright/test'

// Checks of the site audit (AUDIT-FIXES.md, 29/12/2026). Read-only: every request that is not a GET is blocked.
type Row = Record<string, unknown>
interface Mock {
  /** Changes the product list before the page gets it. */
  products?: (rows: Row[]) => Row[]
  campaigns?: Row[]
}

async function open(page: Page, path: string, width: number, mock: Mock = {}, height = 900) {
  await page.route(/\/api\/v1\//, async (route) => {
    if (route.request().method() !== 'GET') return route.abort()
    const url = new URL(route.request().url())
    const response = await route.fetch()
    const headers = { ...response.headers(), 'access-control-allow-origin': '*', 'content-encoding': '' }
    const send = (body: unknown) => route.fulfill({ status: 200, headers, contentType: 'application/json', body: JSON.stringify(body) })
    if (mock.products && /\/products$/.test(url.pathname)) {
      const body = (await response.json()) as { data: Row[] }
      return send({ ...body, data: mock.products(body.data) })
    }
    if (mock.products && /\/products\/[^/]+$/.test(url.pathname)) {
      const body = (await response.json()) as { data: Row }
      return send({ ...body, data: mock.products([body.data])[0] })
    }
    if (mock.campaigns && /\/campaigns$/.test(url.pathname)) return send({ success: true, data: mock.campaigns })
    return route.fulfill({ response, headers: { ...response.headers(), 'access-control-allow-origin': '*' } })
  })
  await page.setViewportSize({ width, height })
  await page.goto(path, { waitUntil: 'networkidle' })
}

// A request may still be open when a test ends.
test.afterEach(({ page }) => page.unrouteAll({ behavior: 'ignoreErrors' }))

const take = (n: number) => (rows: Row[]) => Array.from({ length: n }, (_, i) => ({ ...rows[i % rows.length], id: i < rows.length ? rows[i].id : `extra-${i}` }))
const CAMPAIGN = { id: 'c-test', name: 'Khuyến mãi thử', description: '', discount_type: 'percentage', discount_value: 15, starts_at: '2020-01-01T00:00:00+07:00', ends_at: new Date(Date.now() + 2 * 86_400_000).toISOString(), is_active: true }
const onSale = (rows: Row[]) => rows.map((p) => ({ ...p, campaign_id: CAMPAIGN.id, discount_price: Math.round((Number(p.base_price) * 0.85) / 1000) * 1000 }))
const PDP = '/products/coi-nguon-que-huong'
const buyNow = (page: Page) => page.getByRole('button', { name: 'Mua ngay', exact: true }).filter({ visible: true })

/** Cards whose photo box is not 19:10, or whose painting is cropped or sticks out of its box. */
const badCards = (page: Page) =>
  page.locator('.dd-pcard').filter({ visible: true }).evaluateAll((cards) =>
    cards.flatMap((card) => {
      const img = card.querySelector('img')!
      const box = card.querySelector('a')!.getBoundingClientRect()
      const r = img.getBoundingClientRect()
      const inside = r.left >= box.left + 5 && r.right <= box.right - 5 && r.top >= box.top + 5 && r.bottom <= box.bottom - 5
      const whole = getComputedStyle(img).objectFit === 'contain'
      return Math.abs(box.width / box.height - 1.9) < 0.03 && inside && whole ? [] : [`${img.alt}: box ${box.width}x${box.height}, photo ${r.width}x${r.height}`]
    })
  )

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`cards: 19:10 box with the whole painting, at ${width}px`, async ({ page }) => {
    await open(page, '/products', width, {}, 2400)
    await expect(page.locator('.dd-pcard').first()).toBeVisible()
    expect(await badCards(page)).toEqual([])
    await page.goto('/', { waitUntil: 'networkidle' })
    expect(await badCards(page)).toEqual([])
  })

  test(`listing: the size guide fills the last row, at ${width}px`, async ({ page }) => {
    let count = 0
    await open(page, '/products', width, { products: (rows) => take(count)(rows) }, 2400).catch(() => undefined)
    const cols = width >= 1024 ? 4 : width >= 768 ? 3 : 2
    for (count of [7, 12, 1]) {
      await page.goto('/products', { waitUntil: 'networkidle' })
      const shown = Math.min(count, 11)
      await expect(page.locator('.dd-pcard').filter({ visible: true })).toHaveCount(shown)
      const guide = page.locator('[data-size-guide]').filter({ visible: true })
      await expect(guide).toHaveCount(1)
      const full = shown % cols === 0
      await expect(guide).toHaveAttribute('data-size-guide', full ? 'row' : 'tile')
      if (full) continue
      const edges = await guide.evaluate((el) => {
        const grid = el.parentElement!.getBoundingClientRect()
        const r = el.getBoundingClientRect()
        const last = [...el.parentElement!.querySelectorAll('.dd-pcard')].at(-1)!.getBoundingClientRect()
        return { right: grid.right - r.right, sameRow: Math.abs(r.top - last.top) }
      })
      expect(Math.abs(edges.right)).toBeLessThan(1)
      expect(edges.sameRow).toBeLessThan(1)
    }
  })

  test(`no sideways scroll or page error, at ${width}px`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await open(page, '/products', width)
    for (const path of ['/products', PDP, '/cart', '/checkout', '/guides', '/contact', '/policies', '/policies/warranty', '/how-to-buy']) {
      await page.goto(path, { waitUntil: 'load' })
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
    }
    expect(errors).toEqual([])
  })
}

test('no layout shift while the photos load', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { shift: number }
    w.shift = 0
    new PerformanceObserver((list) => list.getEntries().forEach((e) => (w.shift += (e as unknown as { value: number }).value))).observe({ type: 'layout-shift', buffered: true })
  })
  await open(page, '/products', 1440)
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/', '/products', '/guides', PDP]) {
      await page.goto(path, { waitUntil: 'networkidle' })
      expect(await page.evaluate(() => (window as unknown as { shift: number }).shift), `${path} ${width}px`).toBeLessThan(0.003)
    }
  }
})

test('listing: no result at all still offers the size guide once', async ({ page }) => {
  await open(page, '/products', 1440, { products: () => [] })
  await expect(page.getByText('Chưa có sản phẩm')).toBeVisible()
  await expect(page.locator('[data-size-guide]').filter({ visible: true })).toHaveCount(1)
})

test('listing: the price line names what the prices cover', async ({ page }) => {
  await open(page, '/products', 1440)
  const note = page.locator('[data-price-note]')
  await expect(note).toHaveText('Giá theo kích thước, khung gỗ sồi, đồng vàng.')
  await page.getByLabel('Kích thước').filter({ visible: true }).selectOption('1')
  await expect(note).toHaveText('Giá 127×237 cm, khung gỗ sồi, đồng vàng.')
})

test('listing: no price line when a card is not oak and yellow copper', async ({ page }) => {
  await open(page, '/products', 1440, { products: (rows) => rows.map((p, i) => (i ? p : { ...p, default_variant: { khung: 'lim', chat_lieu: 'đồng vàng' } })) })
  await expect(page.locator('[data-price-note]')).toHaveCount(0)
})

for (const width of [375, 1440]) {
  test(`campaign: badge, struck price and end date fit, at ${width}px`, async ({ page }) => {
    await open(page, '/products', width, { products: onSale, campaigns: [CAMPAIGN] }, 2400)
    const card = page.locator('.dd-pcard').first()
    await expect(card.locator('.promo-badge')).toHaveText('−15%')
    await expect(card.locator('s')).toBeVisible()
    await expect(card).toContainText('Còn')
    // A card on sale shows one price, not the range the line describes.
    await expect(page.locator('[data-price-note]')).toHaveCount(0)
    expect(await badCards(page)).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })
}

for (const id of ['coi-nguon-que-huong', 'ma-dao-thanh-cong']) {
  test(`product ${id}: "Mua ngay" is on the first screen at 1440px`, async ({ page }) => {
    await open(page, `/products/${id}`, 1440)
    const box = (await buyNow(page).boundingBox())!
    expect(box.y + box.height).toBeLessThanOrEqual(780)
  })
}

test('gallery: Cội Nguồn has named photos, others only their own', async ({ page }) => {
  await open(page, PDP, 1440)
  await expect(page.getByRole('button', { name: /^Xem ảnh: / })).toHaveText(['✓ Chính diện', 'Ảnh 2', 'Treo trên tường', 'Nét chạm nổi', 'Khung gỗ'])
  await page.getByRole('button', { name: 'Xem ảnh: Khung gỗ' }).click()
  await expect(page.getByRole('button', { name: 'Xem ảnh: Khung gỗ' })).toHaveAttribute('aria-pressed', 'true')
  await page.goto('/products/ma-dao-thanh-cong', { waitUntil: 'networkidle' })
  await expect(page.locator('[data-gallery-track] > div')).toHaveCount(1)
  await expect(page.locator('main img[src*="craft-detail"], [data-gallery-track] img[src*="craft-detail"]')).toHaveCount(0)
})

test('floating contact buttons: gone from product and contact pages only', async ({ page }) => {
  await open(page, PDP, 1440)
  await expect(page.locator('[data-contact-float]')).toHaveCount(0)
  await page.goto('/contact')
  await expect(page.locator('[data-contact-float]')).toHaveCount(0)
  for (const path of ['/products', '/guides', '/']) {
    await page.goto(path)
    await expect(page.locator('[data-contact-float]')).toBeVisible()
  }
})

for (const width of [320, 375, 768, 1440]) {
  test(`cart and checkout: whole photos, prices on one line, terms once, at ${width}px`, async ({ page }) => {
    await open(page, PDP, width)
    await page.getByRole('button', { name: 'Thêm vào giỏ' }).filter({ visible: true }).first().click()
    await expect.poll(() => page.evaluate(() => JSON.stringify({ ...localStorage }).includes('coi-nguon-que-huong'))).toBe(true)
    await page.goto('/cart', { waitUntil: 'networkidle' })
    const ratio = await page.locator('li[data-flip-item] img').evaluate((el) => el.clientWidth / el.clientHeight)
    expect(Math.abs(ratio - 1.9)).toBeLessThan(0.05)
    await page.goto('/checkout', { waitUntil: 'networkidle' })
    await expect(page.locator('[data-trust-ticks]').filter({ visible: true })).toHaveCount(1)
    await expect(page.locator('[data-trust-ticks]').filter({ visible: true }).locator('li')).toHaveCount(4)
    if (width < 1024) await page.getByRole('button', { name: /Đơn hàng/ }).click()
    const line = page.locator('form aside li, #checkout-summary li').filter({ visible: true }).first()
    await expect(line).toContainText('5.000.000đ')
    const m = await line.evaluate((li) => {
      const img = li.querySelector('img')!
      const price = li.querySelector('.price-num')!
      return { w: img.clientWidth, h: img.clientHeight, fit: getComputedStyle(img).objectFit, lines: price.getClientRects().length, out: price.getBoundingClientRect().right - li.getBoundingClientRect().right }
    })
    expect(m.w).toBe(width < 768 ? 96 : 120)
    expect(Math.abs(m.w / m.h - 1.9)).toBeLessThan(0.05)
    expect(m.fit).toBe('contain')
    expect(m.lines).toBe(1)
    expect(m.out).toBeLessThanOrEqual(0.5)
  })
}

test('guides: date and read time on every card', async ({ page }) => {
  await open(page, '/guides', 1440)
  const cards = page.locator('a[href^="/guides/"]').filter({ has: page.locator('h2, [data-post-meta]') })
  for (const text of await cards.locator('[data-post-meta]').allTextContents()) expect(text).toMatch(/^\d{2}\/\d{2}\/\d{4} · \d+ phút đọc$/)
  await expect(page.locator('[data-post-meta]')).toHaveCount(await page.locator('.dd-card.mm-tile').count())
})

test('policies: the support card leaves no empty cell', async ({ page }) => {
  for (const width of [768, 1440]) {
    await open(page, '/policies', width)
    const gap = await page.getByRole('heading', { name: 'Hỗ trợ' }).evaluate((h) => {
      const card = h.parentElement!
      return card.parentElement!.getBoundingClientRect().right - card.getBoundingClientRect().right
    })
    expect(Math.abs(gap)).toBeLessThan(1)
  }
})

test('top bar: one line on every phone', async ({ page }) => {
  await open(page, '/guides', 320)
  for (const width of [320, 344, 345, 360, 371, 372, 375, 390, 430]) {
    await page.setViewportSize({ width, height: 800 })
    const m = await page.locator('.dd-bar').filter({ visible: true }).first().evaluate((bar) => {
      const text = bar.querySelector('span')!
      const r = text.getBoundingClientRect()
      return { lines: Math.round(r.height / parseFloat(getComputedStyle(text).lineHeight)), left: r.left, right: innerWidth - r.right, size: getComputedStyle(text).fontSize }
    })
    expect(m.lines, `${width}px`).toBe(1)
    expect(Math.min(m.left, m.right), `${width}px`).toBeGreaterThanOrEqual(12)
    expect(m.size).toBe(width >= 372 ? '13px' : '12px')
  }
})

for (const theme of ['default', 'tet', 'christmas', 'dong-dem']) {
  test(`contrast of the small text, theme ${theme}`, async ({ page }) => {
    await open(page, `/products?theme=${theme}`, 1440)
    const measure = () =>
      page.evaluate(() => {
        const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
        const rgba = (c: string) => {
          canvas.clearRect(0, 0, 1, 1)
          canvas.fillStyle = c
          canvas.fillRect(0, 0, 1, 1)
          const d = canvas.getImageData(0, 0, 1, 1).data
          return [d[0], d[1], d[2], d[3] / 255]
        }
        const lum = (c: number[]) => {
          const [r, g, b] = c.slice(0, 3).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
          return 0.2126 * r + 0.7152 * g + 0.0722 * b
        }
        // Every colour the nearest painted ancestor can have behind the text (all stops of a gradient).
        const behind = (el: Element | null): number[][] => {
          for (; el; el = el.parentElement) {
            const s = getComputedStyle(el)
            const stops = (s.backgroundImage.match(/gradient\(.*\)/) ? s.backgroundImage.match(/rgba?\([^)]+\)|color\([^)]+\)/g) ?? [] : []).map(rgba).filter((c) => c[3] > 0.95)
            if (stops.length) return stops
            const c = rgba(s.backgroundColor)
            if (c[3] > 0.95) return [c]
          }
          return [[255, 255, 255, 1]]
        }
        return ['.dd-bar span', '.dd-bar-foot span.font-semibold', '.dd-deskhead a span span', '[data-price-note]', '[data-post-meta]', '[role="group"] > div > span'].flatMap((sel) =>
          [...document.querySelectorAll<HTMLElement>(sel)].filter((e) => e.offsetParent).slice(0, 3).flatMap((e) => {
            const f = rgba(getComputedStyle(e).color)
            const worst = Math.min(...behind(e).map((b) => {
              const mixed = [0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3]))
              const [x, y] = [lum(mixed), lum(b)].sort((p, q) => q - p)
              return (x + 0.05) / (y + 0.05)
            }))
            return worst < 4.5 ? [`${sel} "${e.textContent?.trim().slice(0, 24)}" ${worst.toFixed(2)}`] : []
          })
        )
      })
    expect(await measure()).toEqual([])
    await page.goto('/guides', { waitUntil: 'networkidle' })
    expect(await measure()).toEqual([])
    await page.goto(PDP, { waitUntil: 'networkidle' })
    expect(await measure()).toEqual([])
  })
}

test.describe('admin photos', () => {
  const PHOTO = 'https://res.cloudinary.com/dodongtruongthoi/image/upload/v1797954573/library/sxyyeq0dkhsdf3z0itag.jpg'
  const line = { product_id: 'p1', product_title: 'Tranh Đồng Cội Nguồn Quê Hương', size_label: '90x170', selected_attrs: { khung: 'gỗ sồi' }, quantity: 1, unit_price: 5_000_000 }
  const order = { id: 'aaaaaaaa-0000-0000-0000-000000000000', phone: '0900000000', customer_name: 'Khách thử', note: null, status: 'pending_confirm', admin_note: null, payment_method: 'transfer', total_amount: 10_000_000, created_at: '2026-12-29T09:00:00+07:00', items: [{ ...line, variant_image_url: PHOTO }, line] }
  const product = { id: 'p1', title: line.product_title, subtitle: '', category_id: 'c1', base_price: 5_000_000, is_active: true, images: [{ url: PHOTO }] }

  // Invented data and a made-up token: the shop's own admin is never called.
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('ddtt_admin_token', 'test'))
    await page.route(/\/api\/v1\/admin\//, (route) => {
      const path = new URL(route.request().url()).pathname
      const data = /\/orders\/[^/]+$/.test(path) ? order : /\/orders$/.test(path) ? [order] : /\/products$/.test(path) ? [product] : []
      return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify({ success: true, data }) })
    })
  })

  for (const width of [375, 768, 1440]) {
    test(`19:10 and uncropped, at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const path of ['/admin/products', `/admin/orders/${order.id}`]) {
        await page.goto(path)
        // The second order line has no photo: no empty frame.
        const thumbs = page.locator('[data-admin-thumb]').filter({ visible: true })
        await expect(thumbs).toHaveCount(1)
        const m = await thumbs.evaluate((el) => ({ w: el.clientWidth + 2, h: el.clientHeight + 2, fit: getComputedStyle(el.querySelector('img')!).objectFit }))
        expect(m.w).toBe(width < 768 ? 84 : 96)
        expect(Math.abs(m.w / m.h - 1.9)).toBeLessThan(0.05)
        expect(m.fit).toBe('contain')
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
      }
    })
  }

  test('orders on phones: no dot before the payment method', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 })
    await page.goto('/admin/orders')
    await expect(page.locator('li').filter({ hasText: 'Khách thử' }).getByText('Chuyển khoản', { exact: true })).toBeVisible()
  })
})
