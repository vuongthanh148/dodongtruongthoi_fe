import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isCategoryEmpty } from './category-indexing.ts'

test('a category with no paintings in a non-empty list is empty', () => {
  assert.equal(isCategoryEmpty([{ categoryId: 'a' }, { categoryId: 'b' }], 'c'), true)
})

test('a category with at least one painting is not empty', () => {
  assert.equal(isCategoryEmpty([{ categoryId: 'a' }, { categoryId: 'b' }], 'b'), false)
})

test('an empty list (backend trouble) never marks a category empty', () => {
  assert.equal(isCategoryEmpty([], 'a'), false)
})
