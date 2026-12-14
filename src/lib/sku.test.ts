import { test } from 'node:test'
import assert from 'node:assert/strict'
import { variantPrice } from './sku.ts'

// Matrices copied from the live API (dodongtruongthoi-api /api/v1/products), 14/12/2026.
const sku = (size: string, attrs: Record<string, string>, price: number) => ({
  id: `${size}-${Object.values(attrs).join('-')}`,
  product_id: 'p',
  size_code: size,
  attrs,
  price,
  sort_order: 0,
})
const sizes = [
  { code: '90-170', price: 0 },
  { code: '127-237', price: 0 },
  { code: '155-255', price: 0 },
]

const VINH_QUY = {
  price: 5500000,
  sizes,
  skus: [
    sku('90-170', {"chat_lieu": "đồng đỏ", "khung": "gỗ sồi"}, 6500000),
    sku('90-170', {"chat_lieu": "đồng đỏ", "khung": "hương đá"}, 9300000),
    sku('90-170', {"chat_lieu": "đồng đỏ", "khung": "lim"}, 9300000),
    sku('90-170', {"chat_lieu": "đồng vàng", "khung": "gỗ sồi"}, 5500000),
    sku('90-170', {"chat_lieu": "đồng vàng", "khung": "hương đá"}, 8500000),
    sku('90-170', {"chat_lieu": "đồng vàng", "khung": "lim"}, 8500000),
    sku('127-237', {"chat_lieu": "đồng đỏ", "khung": "gỗ sồi"}, 10500000),
    sku('127-237', {"chat_lieu": "đồng đỏ", "khung": "hương đá"}, 14000000),
    sku('127-237', {"chat_lieu": "đồng đỏ", "khung": "lim"}, 14000000),
    sku('127-237', {"chat_lieu": "đồng vàng", "khung": "gỗ sồi"}, 9500000),
    sku('127-237', {"chat_lieu": "đồng vàng", "khung": "hương đá"}, 12800000),
    sku('127-237', {"chat_lieu": "đồng vàng", "khung": "lim"}, 12800000),
    sku('155-255', {"chat_lieu": "đồng đỏ", "khung": "gỗ sồi"}, 16000000),
    sku('155-255', {"chat_lieu": "đồng đỏ", "khung": "hương đá"}, 19500000),
    sku('155-255', {"chat_lieu": "đồng đỏ", "khung": "lim"}, 19500000),
    sku('155-255', {"chat_lieu": "đồng vàng", "khung": "gỗ sồi"}, 14500000),
    sku('155-255', {"chat_lieu": "đồng vàng", "khung": "hương đá"}, 18000000),
    sku('155-255', {"chat_lieu": "đồng vàng", "khung": "lim"}, 18000000),
  ],
}

test('every combination returns its exact SKU price (cheapest and most expensive included)', () => {
  for (const s of VINH_QUY.skus) assert.equal(variantPrice(VINH_QUY, s.size_code, s.attrs), s.price)
  assert.equal(variantPrice(VINH_QUY, '90-170', { chat_lieu: 'đồng vàng', khung: 'gỗ sồi' }), 5500000)
  assert.equal(variantPrice(VINH_QUY, '155-255', { chat_lieu: 'đồng đỏ', khung: 'hương đá' }), 19500000)
  assert.equal(variantPrice(VINH_QUY, '127-237', { chat_lieu: 'đồng đỏ', khung: 'lim' }), 14000000)
})

test('display-only extra options do not change the price', () => {
  assert.equal(variantPrice(VINH_QUY, '90-170', { chat_lieu: 'đồng đỏ', khung: 'gỗ sồi', hang: 'thường' }), 6500000)
})

test('unavailable combinations are null, never another variant or the base price', () => {
  assert.equal(variantPrice(VINH_QUY, '90-170', { chat_lieu: 'đồng vàng', khung: 'mun' }), null)
  assert.equal(variantPrice(VINH_QUY, '200-300', { chat_lieu: 'đồng vàng', khung: 'gỗ sồi' }), null)
  assert.equal(variantPrice(VINH_QUY, '90-170', {}), null)
  assert.equal(variantPrice(VINH_QUY, undefined, { chat_lieu: 'đồng vàng', khung: 'gỗ sồi' }), null)
})

test('a SKU matrix with a hole: only the hole is unavailable', () => {
  const holey = { price: 5500000, sizes, skus: VINH_QUY.skus.filter((s) => !(s.size_code === '127-237' && s.attrs.khung === 'lim' && s.attrs.chat_lieu === 'đồng vàng')) }
  assert.equal(variantPrice(holey, '127-237', { chat_lieu: 'đồng vàng', khung: 'lim' }), null)
  assert.equal(variantPrice(holey, '127-237', { chat_lieu: 'đồng vàng', khung: 'hương đá' }), 12800000)
})

test('campaign-adjusted SKU uses list_price as the list price', () => {
  const p = { price: 100, sizes: [], skus: [{ ...sku('A', {}, 70), list_price: 100 }] }
  assert.equal(variantPrice(p, 'A', {}), 100)
})

test('product without SKUs keeps size price, then base price', () => {
  const legacy = { price: 8500000, sizes: [{ code: 'L', price: 7200000 }, { code: 'M', price: 0 }], skus: [] }
  assert.equal(variantPrice(legacy, 'L', {}), 7200000)
  assert.equal(variantPrice(legacy, 'M', {}), 8500000)
  assert.equal(variantPrice({ price: 0, sizes: [], skus: [] }, null, {}), null)
})
