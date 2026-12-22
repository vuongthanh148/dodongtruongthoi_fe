import { test } from 'node:test'
import assert from 'node:assert/strict'
import { variantPrice } from './sku.ts'
import { formatDelta, formatMillions, optionDeltaLine } from './pdp-price.ts'

// Cội Nguồn price matrix in millions: [frame: oak | hương đá][copper: vàng | đỏ][grade: thường | chạm kĩ][size].
const TABLE = [
  [[[5, 7, 13.5], [5.5, 9.5, 14.5]], [[6, 9, 15], [6.5, 10.5, 16]]],
  [[[7, 10, 16], [8.5, 12.8, 18]], [[8, 11, 17], [9.3, 14, 19.5]]],
]
const SIZES = ['90-170', '127-237', '155-255']
const FRAMES = ['gỗ sồi', 'hương đá']
const COPPERS = ['đồng vàng', 'đồng đỏ']
const GRADES = ['hàng thường', 'chạm kĩ hơn']

const skus = SIZES.flatMap((size, s) =>
  FRAMES.flatMap((khung, f) =>
    COPPERS.flatMap((chat_lieu, c) =>
      GRADES.map((hang, g) => ({
        id: `${size}-${f}-${c}-${g}`,
        product_id: 'coi-nguon-que-huong',
        size_code: size,
        attrs: { khung, chat_lieu, hang },
        price: Math.round(TABLE[f][c][g][s] * 1e6),
        sort_order: 0,
      }))
    )
  )
)
const product = { skus, sizes: SIZES.map((code) => ({ code, price: 0 })), price: 5000000 }
const price = (size: string | null | undefined, attrs: Record<string, string>) => variantPrice(product, size, attrs)
const base = { khung: 'gỗ sồi', chat_lieu: 'đồng vàng', hang: 'hàng thường' }

test('formatMillions', () => {
  assert.equal(formatMillions(7000000), '7 triệu')
  assert.equal(formatMillions(12800000), '12,8 triệu')
  assert.equal(formatMillions(500000), '0,5 triệu')
})

test('formatDelta: sign, comma, nothing at 0', () => {
  assert.equal(formatDelta(2000000), '+2 triệu')
  assert.equal(formatDelta(500000), '+0,5 triệu')
  assert.equal(formatDelta(-500000), '\u22120,5 triệu')
  assert.equal(formatDelta(0), '')
  assert.equal(formatDelta(30000), '')
})

test('90x170, hàng thường, đồng vàng: frame, copper and grade differences', () => {
  assert.equal(optionDeltaLine(price, '90-170', base, 'khung', FRAMES, 'hương đá'), '+2 triệu')
  assert.equal(optionDeltaLine(price, '90-170', base, 'chat_lieu', COPPERS, 'đồng đỏ'), '+1 triệu')
  assert.equal(optionDeltaLine(price, '90-170', base, 'hang', GRADES, 'chạm kĩ hơn'), '+0,5 triệu')
})

test('the base option shows nothing', () => {
  assert.equal(optionDeltaLine(price, '90-170', base, 'khung', FRAMES, 'gỗ sồi'), '')
  assert.equal(optionDeltaLine(price, '90-170', base, 'hang', GRADES, 'hàng thường'), '')
})

test('other choices stay as selected: 127x237 chạm kĩ vàng, hương đá vs oak = +3,3', () => {
  const attrs = { ...base, hang: 'chạm kĩ hơn' }
  assert.equal(optionDeltaLine(price, '127-237', attrs, 'khung', FRAMES, 'hương đá'), '+3,3 triệu')
})

test('a combination that is not sold gives no line', () => {
  const missing = (size: string | null | undefined, attrs: Record<string, string>) =>
    attrs.khung === 'hương đá' ? null : price(size, attrs)
  assert.equal(optionDeltaLine(missing, '90-170', base, 'khung', FRAMES, 'hương đá'), '')
})

test('a negative difference when the first value is the dearer one', () => {
  assert.equal(optionDeltaLine(price, '90-170', base, 'khung', ['hương đá', 'gỗ sồi'], 'gỗ sồi'), '\u22122 triệu')
})
