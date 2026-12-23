import assert from 'node:assert/strict'
import { test } from 'node:test'
import { changesPages, changesProductList } from './product-list-refresh.ts'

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

test('writes to settings, banners, customer photos and campaigns refresh the pages', () => {
  assert.equal(changesPages('PUT', '/settings'), true)
  assert.equal(changesPages('POST', '/banners'), true)
  assert.equal(changesPages('PUT', '/banners/hero-1'), true)
  assert.equal(changesPages('DELETE', '/customer-photos/3'), true)
  assert.equal(changesPages('PUT', '/campaigns/tet'), true)
})

test('reads and unrelated writes do not refresh the pages', () => {
  assert.equal(changesPages('GET', '/settings'), false)
  assert.equal(changesPages(undefined, '/banners'), false)
  assert.equal(changesPages('PUT', '/products/chim-cong'), false)
  assert.equal(changesPages('PUT', '/settings-extra'), false)
})
