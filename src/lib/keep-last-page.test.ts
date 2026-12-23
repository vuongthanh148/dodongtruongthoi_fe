import assert from 'node:assert/strict'
import { test } from 'node:test'
import { shouldKeepLastPage } from './keep-last-page.ts'

test('keeps the last page only when data is missing in production, outside the build', () => {
  assert.equal(shouldKeepLastPage(true, 'production', undefined), true)
  assert.equal(shouldKeepLastPage(true, 'production', 'phase-production-server'), true)
})

test('does not throw when data is present, during the build, or in dev', () => {
  assert.equal(shouldKeepLastPage(false, 'production', undefined), false)
  assert.equal(shouldKeepLastPage(true, 'production', 'phase-production-build'), false)
  assert.equal(shouldKeepLastPage(true, 'development', undefined), false)
  assert.equal(shouldKeepLastPage(true, undefined, undefined), false)
})
