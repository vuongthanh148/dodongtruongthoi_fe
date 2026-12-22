import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fromMillions, missingPrice, toMillions } from './admin-price-table.ts'

test('millions keep every real price unchanged in both directions', () => {
  for (const vnd of ['5000000', '5500000', '12800000', '13500000', '19500000', '9300000', '5550500']) {
    assert.equal(fromMillions(toMillions(vnd)), vnd)
  }
  assert.equal(toMillions('13500000'), '13,5')
  assert.equal(fromMillions('13.5'), '13500000')
})

test('text that is not a price becomes a missing price, never a wrong one', () => {
  for (const text of ['', ' ', 'abc', '-5', '1.300.000', '5tr']) assert.equal(fromMillions(text), '0')
  assert.equal(toMillions('0'), '')
})

test('names the first combination without a price', () => {
  const label = (code: string | null) => (code === '127-237' ? '127×237 cm' : '')
  const ok = { size_code: '127-237', attrs: { khung: 'gỗ sồi' }, price: '7000000' }
  const bad = { size_code: '127-237', attrs: { khung: 'gỗ sồi', chat_lieu: 'đồng đỏ' }, price: '0' }
  assert.equal(missingPrice([ok], label), null)
  assert.equal(missingPrice([ok, bad], label), 'Thiếu giá: gỗ sồi, đồng đỏ, 127×237 cm')
  assert.equal(missingPrice([bad, bad], label), 'Thiếu giá: gỗ sồi, đồng đỏ, 127×237 cm (và 1 ô khác)')
})
