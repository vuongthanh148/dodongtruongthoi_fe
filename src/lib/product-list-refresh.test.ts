import assert from 'node:assert/strict'
import { test } from 'node:test'
import { changesProductList } from './product-list-refresh.ts'

test('writes to products, campaigns and categories refresh the list', () => {
  assert.equal(changesProductList('PUT', '/products/chim-cong/skus'), true)
  assert.equal(changesProductList('POST', '/campaigns'), true)
  assert.equal(changesProductList('DELETE', '/products/chim-cong'), true)
})

test('reads and other writes do not', () => {
  assert.equal(changesProductList('GET', '/products'), false)
  assert.equal(changesProductList(undefined, '/products'), false)
  assert.equal(changesProductList('PUT', '/settings'), false)
  assert.equal(changesProductList('PUT', '/customer-photos/1'), false)
})
