import a from 'node:assert/strict'
import { test } from 'node:test'
import { frontAttrs, frontOfSize, galleryImages, pickFront } from './front-photo.ts'

const small = { id: 'small', name: 'x-90-170-front', attrs: frontAttrs('90-170') }
const mid = { id: 'mid', name: 'x-127-237-front', attrs: frontAttrs('127-237') }
const named = { id: 'named', name: 'Coi-Nguon-FRONT.jpg', attrs: [] }
const plain = { id: 'plain', name: 'phong-khach', attrs: [{ key: 'hang', value: 'thường' }] }

test('a size uses its own photo first', () => {
  a.equal(pickFront([named, small, mid], '127-237'), mid)
  a.equal(frontOfSize([named, small], '127-237'), undefined)
})

test('without one it uses the general front photo, never the photo of another size', () => {
  a.equal(pickFront([small, named], '155-255'), named)
  a.equal(pickFront([small, plain], '155-255'), undefined)
})

test('the gallery leaves out photos of other sizes, but is never empty', () => {
  a.deepEqual(galleryImages([plain, small, mid], '127-237'), [plain, mid])
  a.deepEqual(galleryImages([small], '127-237'), [small])
  a.deepEqual(galleryImages([plain, named], null), [plain, named])
})
