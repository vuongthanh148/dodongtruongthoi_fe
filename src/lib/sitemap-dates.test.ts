import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ddmmyyyyToIso, newestDate } from './sitemap-dates.ts'

test('newestDate picks the latest and ignores missing or bad values', () => {
  assert.equal(newestDate(['2026-12-01', undefined, '2026-12-20T10:00:00Z', null, 'nope', '2026-11-30']), '2026-12-20T10:00:00Z')
})

test('newestDate is undefined when nothing is usable', () => {
  assert.equal(newestDate([]), undefined)
  assert.equal(newestDate([undefined, 'nope', '']), undefined)
})

test('ddmmyyyyToIso converts dd/mm/yyyy', () => {
  assert.equal(ddmmyyyyToIso('22/12/2026'), '2026-12-22')
})

test('ddmmyyyyToIso is undefined when malformed', () => {
  assert.equal(ddmmyyyyToIso(undefined), undefined)
  assert.equal(ddmmyyyyToIso(''), undefined)
  assert.equal(ddmmyyyyToIso('2026-12-22'), undefined)
  assert.equal(ddmmyyyyToIso('22/12'), undefined)
})
