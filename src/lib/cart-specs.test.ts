import test from 'node:test'
import { strict as a } from 'node:assert'
import { changeOptionsHref, specRows } from './cart-specs.ts'

test('rows: size, frame, copper, grade in that order with labels', () => {
  const rows = specRows('127×237', { hang: 'hàng thường', chat_lieu: 'đồng vàng', khung: 'sồi' })
  a.deepEqual(rows, [
    { label: 'Kích thước', value: '127×237 cm' },
    { label: 'Khung', value: 'Gỗ sồi' },
    { label: 'Loại đồng', value: 'Đồng vàng' },
    { label: 'Loại hàng', value: 'Hàng thường' },
  ])
})

test('rows: no size, no attrs', () => {
  a.deepEqual(specRows(undefined, undefined), [])
})

test('link carries size and options', () => {
  const href = changeOptionsHref('coi-nguon', 's1', '127-237', { khung: 'sồi' })
  const u = new URL(href, 'https://x.test')
  a.equal(u.pathname, '/products/coi-nguon')
  a.equal(u.searchParams.get('size'), '127x237')
  a.equal(u.searchParams.get('sizeId'), 's1')
  a.equal(u.searchParams.get('khung'), 'sồi')
})

test('link without options is the bare product path', () => {
  a.equal(changeOptionsHref('p', undefined, null, {}), '/products/p')
})
