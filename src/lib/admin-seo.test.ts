import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SEARCH_METRICS, niceTop, pageName, seoChange, seoGuide, sitemapStatus, vnClock } from './admin-seo.ts'

const metric = (id: string) => SEARCH_METRICS.find((m) => m.id === id)!
const view = { account: 'dodong-seo-reader@dodong-seo.iam.gserviceaccount.com', site: 'sc-domain:dodong.store', property_id: '571037633' }

test('rate and position are empty, not zero, when nothing was shown', () => {
  assert.equal(metric('ctr').value({}), null)
  assert.equal(metric('position').value({}), null)
  assert.equal(metric('clicks').value({}), 0)
  assert.equal(metric('ctr').format(metric('ctr').value({ clicks: 1, impressions: 8 })!), '12,5%')
})

test('a smaller position is an improvement', () => {
  assert.deepEqual(seoChange(metric('position'), { impressions: 1, position: 4 }, { impressions: 1, position: 9 }), { text: '▲ Tốt hơn, kỳ trước 9,0', tone: 'up' })
  assert.equal(seoChange(metric('clicks'), { clicks: 1 }, { clicks: 3 })?.tone, 'down')
  assert.equal(seoChange(metric('clicks'), {}, {})?.tone, 'same')
  assert.equal(seoChange(metric('clicks'), { clicks: 1 }, undefined), null)
})

test('each guide names the exact account, property and role', () => {
  for (const state of ['no_access', 'no_key'] as const) {
    const search = seoGuide('search', view, state)!
    const visits = seoGuide('visits', view, state)!
    assert.equal(search.copy, view.account)
    assert.match(search.steps.join(' '), /sc-domain:dodong\.store.*Bị hạn chế/)
    assert.match(visits.steps.join(' '), /571037633.*Người xem/)
  }
  assert.equal(seoGuide('search', view, 'ok'), null)
  assert.match(seoGuide('visits', view, 'api_off')!.link!.href, /analyticsdata\.googleapis\.com\?project=dodong-seo/)
})

test('names, dates, scale and sitemap', () => {
  assert.equal(pageName('https://www.dodong.store/'), 'Trang chủ')
  assert.equal(pageName('https://www.dodong.store'), 'Trang chủ')
  assert.equal(pageName('https://www.dodong.store/faq'), '/faq')
  assert.equal(pageName('/%E0%A4%A'), '/%E0%A4%A')
  assert.deepEqual(vnClock('2026-12-27T23:05:00Z'), { time: '06:05', date: '28/12' })
  assert.deepEqual([0, 7, 41, 100, 230].map(niceTop), [4, 8, 50, 100, 400])
  assert.equal(sitemapStatus({ submitted: true, pending: false, errors: 0, warnings: 0 }).tone, 'ok')
  assert.equal(sitemapStatus({ submitted: false, pending: false, errors: 0, warnings: 0 }).tone, 'warn')
})
