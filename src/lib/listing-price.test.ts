import test from 'node:test'
import { strict as a } from 'node:assert'
import { defaultVariantRange, formatRange } from './listing-price.ts'

const sku = (size: string, frame: string, copper: string, price: number, hang?: string) => ({
  attrs: { khung: frame, chat_lieu: copper, ...(hang ? { hang } : {}) },
  price,
  _size: size,
})

test('formatRange uses a dot decimal and a spaced en dash', () => {
  a.equal(formatRange(5_000_000, 13_500_000), '5.0 – 13.5 triệu')
  a.equal(formatRange(5_500_000, 14_500_000), '5.5 – 14.5 triệu')
  a.equal(formatRange(6_000_000, 6_000_000), '6.0 triệu')
})

test('range follows the default variant, not the dearest frame or copper', () => {
  const skus = [
    sku('90', 'gỗ sồi', 'đồng vàng', 5_500_000),
    sku('127', 'gỗ sồi', 'đồng vàng', 9_500_000),
    sku('155', 'gỗ sồi', 'đồng vàng', 14_500_000),
    sku('155', 'hương đá', 'đồng đỏ', 19_500_000),
    sku('90', 'lim', 'đồng vàng', 8_500_000),
  ]
  const r = defaultVariantRange(skus, { chat_lieu: 'đồng vàng', khung: 'gỗ sồi' }, 5_500_000)
  a.deepEqual(r, { min: 5_500_000, max: 14_500_000 })
  a.equal(formatRange(r.min, r.max), '5.5 – 14.5 triệu')
})

test('a finish attribute in the default variant narrows the range (Cội Nguồn)', () => {
  const skus = [
    sku('90', 'gỗ sồi', 'đồng vàng', 5_000_000, 'thường'),
    sku('155', 'gỗ sồi', 'đồng vàng', 13_500_000, 'thường'),
    sku('90', 'gỗ sồi', 'đồng vàng', 5_500_000, 'chạm kĩ hơn'),
    sku('155', 'gỗ sồi', 'đồng vàng', 19_500_000, 'chạm kĩ hơn'),
  ]
  const r = defaultVariantRange(skus, { chat_lieu: 'đồng vàng', hang: 'thường', khung: 'gỗ sồi' }, 5_000_000)
  a.equal(formatRange(r.min, r.max), '5.0 – 13.5 triệu')
})

test('falls back to all SKUs, then to the base price', () => {
  a.deepEqual(defaultVariantRange([sku('90', 'lim', 'đồng đỏ', 9_000_000)], { khung: 'gỗ sồi' }, 5_000_000), { min: 9_000_000, max: 9_000_000 })
  a.deepEqual(defaultVariantRange([], {}, 5_000_000), { min: 5_000_000, max: 5_000_000 })
})
