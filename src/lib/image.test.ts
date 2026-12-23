import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cloudinaryWidth } from './image.ts'

test('Cloudinary urls get a width transform', () => {
  assert.equal(
    cloudinaryWidth('https://res.cloudinary.com/demo/image/upload/v1/a.jpg', 640),
    'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_640/v1/a.jpg'
  )
})

test('other urls are returned unchanged', () => {
  assert.equal(cloudinaryWidth('https://example.com/upload/a.jpg', 640), 'https://example.com/upload/a.jpg')
  assert.equal(cloudinaryWidth('/chim-lac.png', 640), '/chim-lac.png')
  assert.equal(cloudinaryWidth('https://res.cloudinary.com/demo/image/fetch/a.jpg', 640), 'https://res.cloudinary.com/demo/image/fetch/a.jpg')
})
