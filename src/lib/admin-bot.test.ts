import assert from 'node:assert/strict'
import { test } from 'node:test'
import { lastChange } from './admin-bot.ts'

const row = { page_slug: 'gia-linh', name: 'Tranh Đồng Gia Linh', enabled: false, changed_by: 'admin', changed_at: '2026-12-29T04:20:00Z' }

test('says who changed the switch and when, in Vietnam time', () => {
  assert.equal(lastChange(row), 'Tắt bởi admin lúc 11:20 29/12/2026')
  assert.equal(lastChange({ ...row, enabled: true }), 'Bật bởi admin lúc 11:20 29/12/2026')
})

test('says nothing when nobody has changed it', () => {
  assert.equal(lastChange({ ...row, changed_by: null, changed_at: null }), null)
})
